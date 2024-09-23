import { User } from "../../../../server/payload-types";
import RentTopFeatured from "@/components/RentTopFeatured";
import RentNewestApp from "@/components/RentNewestApp";

interface RentPageClientProps {
  href?: string;
  user: User | null;
}
const RentPageClient = ({ href, user }: RentPageClientProps) => {
  return (
    <>
      <div className="mx-auto">
        <h1 className="text-3xl font-bold sm:text-3xl px-4 md:px-8 py-4">
          Top Featured
        </h1>
        <RentTopFeatured href={href} user={user} />
      </div>
      <div className="mx-auto">
        <h1 className="text-3xl font-bold sm:text-3xl px-4 py-4 md:px-8">
          Newest App
        </h1>
        <RentNewestApp href={href} user={user} />
      </div>
    </>
  );
};

export default RentPageClient;
