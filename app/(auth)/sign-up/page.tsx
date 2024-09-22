import { Icons } from "@/components/Icons";
import { buttonVariants } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import Container from "@/components/ui/container";
import coinImage from "../../../public/img/coin-png.png";
import SignUpForm from "../../../components/SignUpForm";

const Page = () => {
  return (
    <>
      <Container>
        <div className="container relative flex pt-20 md:mt-5 flex-col items-center justify-center lg:px-0">
          <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
            <p className="text-2xl text-center font-bold animate-pulse w-full">
              <span>
                Sign Up Now <br /> Get 25
              </span>{" "}
              <img
                src={coinImage.src}
                alt="Coin"
                style={{ width: "28px", height: "28px" }}
                className="inline mb-1 -ml-1"
              />{" "}
              <span>Credits Free</span>
            </p>
            <div className="flex flex-col items-center space-y-2 text-center">
              <Icons.logo className="h-20 w-20 fill-muted-foreground" />
              <h1 className="text-2xl font-semibold tracking-tight">
                Create an account
              </h1>

              <Link
                className={buttonVariants({
                  variant: "link",
                  className: "gap-1.5",
                })}
                href="/sign-in"
              >
                Already have an account? Sign-in
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <SignUpForm />
          </div>
        </div>
      </Container>
    </>
  );
};

export default Page;