import { Box } from "lucide-react";
import React from 'react'
import { SpacesHeading } from "@/components/SpacesHeading";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";

const Shape = () => {
  
  return (
    <>
      <Loader />
      <Container>
        <div className="flex md:mt-16  flex-col w-11/12 mx-auto">
          <SpacesHeading
            title="OpenAI shap-e"
            description="Our most advanced 3D generating model."
            icon={Box}
            iconColor="text-violet-500"
            component="Shape"
          />
        </div>
      </Container>
    </>
  );
};
export default Shape