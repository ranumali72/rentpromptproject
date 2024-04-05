
import FilterSideBar from "@/components/FilterSideBar"
import { Button } from "@/components/ui/button"
import Container from "@/components/ui/container"
import SortProducts,  { SortOptions }  from "@/components/SortProducts"
import { useState } from "react"


const page = () => {
  const [sortBy, setSortBy] = useState<SortOptions>("newest")
  return (
    <Container>
      {/* <FilterSideBar sortBy={sortBy} setSortBy={setSortBy} /> */}
      hey
    </Container>
  )
}



export default page
