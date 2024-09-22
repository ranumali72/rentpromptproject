"use client";

import { VideoIcon } from "lucide-react";
import React from "react";
import { SpacesHeading } from "@/components/SpacesHeading";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";

const Video = () => {
  return (
    <>
      <Loader />
      <Container>
        <div className="flex md:mt-16  flex-col w-11/12 mx-auto">
          <SpacesHeading
            title="CogVideoX-2B"
            description="Our most advanced video generating model."
            icon={VideoIcon}
            iconColor="text-yellow-500"
            component="animatediff"
          />
        </div>
      </Container>
    </>
  );
};

export default Video;
