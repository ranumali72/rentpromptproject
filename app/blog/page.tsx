import React from "react";
import Container from "@/components/ui/container";
import BlogChild from "./components/BlogChild";
import HeroSec from "./components/HeroSec";

const App = () => {
  return (
    <>
      <HeroSec />
      <Container>
        <BlogChild />
      </Container>
    </>
  );
};

export default App;
