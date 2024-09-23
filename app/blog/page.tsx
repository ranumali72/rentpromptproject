import React from "react";
import Container from "@/components/ui/container";
import BlogChild from "@/components/BlogChild";
import BlogHeroSec from "@/components/BlogHeroSec";

const App = () => {
  return (
    <>
      <BlogHeroSec />

      <Container>
        <BlogChild />
      </Container>
    </>
  );
};

export default App;
