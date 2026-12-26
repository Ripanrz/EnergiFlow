import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { visibleReportWhere } from "@/lib/policies";
import { jsonError } from "@/lib/http";
export async function GET(){
  const user=await getCurrentUser();if(!user)return jsonError("Silakan masuk terlebih dahulu.",401);
  const reportWhere=visibleReportWhere(user.role,user.id);
  const [assetTotal,activeAssets,criticalAssets,openReports,inReviewReports,resolvedReports,closedReports,recentReports,statusGroups,monthlyRaw]=await Promise.all([
    db.asset.count({where:{deletedAt:null}}),db.asset.count({where:{deletedAt:null,status:"ACTIVE"}}),db.asset.count({where:{deletedAt:null,status:"CRITICAL"}}),
    db.inspectionReport.count({where:{...reportWhere,status:"OPEN"}}),db.inspectionReport.count({where:{...reportWhere,status:"IN_REVIEW"}}),db.inspectionReport.count({where:{...reportWhere,status:"RESOLVED"}}),db.inspectionReport.count({where:{...reportWhere,status:"CLOSED"}}),
    db.inspectionReport.findMany({where:reportWhere,take:5,orderBy:{createdAt:"desc"},include:{createdBy:{select:{fullName:true}},asset:{select:{code:true}}}}),
    db.inspectionReport.groupBy({by:["status"],where:reportWhere,_count:{_all:true}}),
    db.inspectionReport.findMany({where:{...reportWhere,createdAt:{gte:new Date(new Date().getFullYear(),new Date().getMonth()-5,1)}},select:{createdAt:true}}),
  ]);
  const months=Array.from({length:6},(_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-(5-i));return{key:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`,month:new Intl.DateTimeFormat("id-ID",{month:"short"}).format(d)}});
  const trend=months.map(m=>({month:m.month,total:monthlyRaw.filter(r=>`${r.createdAt.getFullYear()}-${String(r.createdAt.getMonth()+1).padStart(2,"0")}`===m.key).length}));
  return NextResponse.json({stats:{assetTotal,activeAssets,criticalAssets,openReports,inReviewReports,resolvedReports,closedReports,totalReports:openReports+inReviewReports+resolvedReports+closedReports},recentReports,reportStatuses:["OPEN","IN_REVIEW","RESOLVED","CLOSED"].map(status=>({status,count:statusGroups.find(g=>g.status===status)?._count._all??0})),trend});
}
