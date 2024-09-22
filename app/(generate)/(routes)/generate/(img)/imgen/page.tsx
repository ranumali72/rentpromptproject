"use client";
import { ImageIcon } from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import { SpacesHeading } from "@/components/SpacesHeading";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";

const Imgen = () => {

  return (
    <>
      <Loader />
      <Container>
        <div className="flex md:mt-16 flex-col w-11/12 mx-auto">
          <SpacesHeading
            title="Stable Diffusion-XL"
            description="Our most advanced image generating model."
            icon={ImageIcon}
            iconColor="text-green-500"
            component="imgen"
          />
        </div>
      </Container>
    </>
  );
};

export default Imgen;
