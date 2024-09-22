import { Music } from "lucide-react";
import React from "react";
import { SpacesHeading } from "@/components/SpacesHeading";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";

const MusicGen = () => {
  return (
    <>
      <Loader />
      <Container>
        <div className="flex md:mt-16  flex-col w-11/12 mx-auto">
          <SpacesHeading
            title="stable-audio-open-1.0 "
            description="Our most advanced music/sound generating model."
            icon={Music}
            iconColor="text-emerald-500"
          />
        </div>
      </Container>
    </>
  );
};
export default MusicGen;
