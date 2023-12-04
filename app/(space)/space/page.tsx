"use client";

import * as z from "zod";

import { useSpace } from "@/app/hooks/use-space";
import { SpaceModal } from "@/components/SpaceModal";
import Container from  "@/components/ui/container"   

const SpacePage =() =>{
    const {isOpen, onClose} = useSpace()

    return(
       <Container>
        <SpaceModal 
        title="New Space"
        description="Create Your Magical Space Here"  
        isOpen={isOpen}
        onClose={onClose}
         >
            Children
         </SpaceModal> 
       </Container> 
    )
}

export default SpacePage;

// const SetupPage = () => {
//   const onOpen = useSpace((state) => state.onOpen);
//   const isOpen = useSpace((state) => state.isOpen);

//   useEffect(() => {
//     if (!isOpen) {
//       onOpen();
//     }
//   }, [isOpen, onOpen]);

//   return null;
// };
 
// export default SetupPage;
