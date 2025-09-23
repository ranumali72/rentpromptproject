"use Client";
import Link from "next/link";

import { MapPin, MailOpenIcon, BookOpen } from "lucide-react";
import MaxWidthWrapper from "@/components/MaxWidthWrapper";
import { GetInTouch } from "@/components/services/getintouch";
import { QuerieForm } from "./querieform";
import { Label } from "../label";
import { Button } from "../button";
import { Input } from "../input";
import { Textarea } from "../textarea";

const AboutUsQueries = ({ showFields }) => {

  return (
    <section className="p-4 md:p-6 lg:py-16 bg-card">
      <div className=" py-10 mx-auto text-center" >
        <div className="flex flex-col md:flex-row gap-x-6 gap-y-6 items-start ">

          <div className="w-full md:w-1/2 h-fit bg-gradient-to-br p-5 rounded-md border-2 border-border/80 hover:border-border">
            <h2
              className="mb-4 text-secondary-foreground text-xl md:text-3xl lg:text-4xl font-bold tracking-tight"
            >
              Contact us
              {/* We&apos;re Here to Help */}
            </h2>
            <iframe className="mt-10 h-60 w-full rounded-sm shadow-lg"
               id="gmap_canvas" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d316.155237526922!2d75.88259669549066!3d22.761999986593455!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x804f412bcded6bb5%3A0x774865efae79f015!2sEstancia%20%3B%20The%20pro-working%20space!5e0!3m2!1sen!2sin!4v1743575237738!5m2!1sen!2sin"></iframe>

           <div className="flex flex-col gap-4 md:flex-row mt-8">
  {/* Mail Button */}
  <Link
    href="mailto:business@rentprompts.com"
    target="_blank"
    className="flex items-center gap-3 rounded-md px-4 py-3 w-full bg-primary text-primary-foreground hover:bg-primary/80 ring-[1px] focus-visible:ring-2 focus-visible:ring-ring duration-150 transition-colors"
  >
    <MailOpenIcon className="w-5 h-5 shrink-0" />
    <div className="flex flex-col text-left">
      <span className="text-sm font-medium">Mail</span>
      <span className="text-xs text-muted-foreground break-all">
        business@rentprompts.com
      </span>
    </div>
  </Link>

  {/* Discord Button */}
  <Link
    href="https://discord.gg/kPkYbzMvN3"
    target="_blank"
    className="flex items-center gap-3 rounded-md px-4 py-3 w-full bg-card text-secondary-foreground hover:bg-secondary/80 border-[1px] border-border/80 duration-150 transition-colors"
  >
    <BookOpen className="w-6 h-6 shrink-0" />
    <div className="flex flex-col text-left">
      <span className="text-sm font-semibold">For Enquiry</span>
      <span className="text-xs text-muted-foreground">
        Join Discord
      </span>
    </div>
  </Link>
</div>

          </div>
          
      <QuerieForm/>
        </div>
      </div>
    </section>
  );


};
export default AboutUsQueries;
