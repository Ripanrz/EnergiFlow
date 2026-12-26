import { AssetDetail } from "@/components/assets/asset-detail";
export default async function AssetPage({params}:{params:Promise<{id:string}>}){const {id}=await params;return <AssetDetail id={id}/>;}
