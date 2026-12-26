import { SearchResults } from "@/components/admin/search-results";
export default async function SearchPage({searchParams}:{searchParams:Promise<{q?:string}>}){const p=await searchParams;return <SearchResults initialQuery={p.q??""}/>;}
