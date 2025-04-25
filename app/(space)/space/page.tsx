import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import SpaceForm from "@/components/SpaceForm";

const SpacePage = () => {
  return (
    <Container>
      <Loader />
      <SpaceForm />
    </Container>
  );
};

export default SpacePage;
