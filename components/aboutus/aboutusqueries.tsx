"use Client";
import Link from "next/link";
import { MailOpenIcon, BookOpen } from "lucide-react";
import { QuerieForm } from "./querieform";

const AboutUsQueries = ({ showFields }) => {

  return (
    <section className="p-4 md:p-6 lg:py-16 bg-card">
      <div className=" py-10 mx-auto" >
        <div className="flex flex-col md:flex-row gap-x-6  gap-y-6 items-start ">

          <div className="w-full md:w-1/2 h-fit bg-gradient-to-br p-5 justify-stretch rounded-md border-2 border-border/80 hover:border-border md:min-h-[468px] lg:min-h-[472px]">
            <h2
              className="text-secondary-foreground text-xl md:text-3xl lg:text-4xl font-bold tracking-tight"
            >
              Contact us
              {/* We&apos;re Here to Help */}
            </h2>
            <iframe className="mt-4 w-full rounded-sm shadow-lg"
               id="gmap_canvas" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3036.2840858321157!2d-75.54496092346944!3d39.73780007151285!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c70d11d3f8e5df%3A0x5d5e5e5e5e5e5e5e!2s221%20W%209th%20St%2C%20Wilmington%2C%20DE%2019801!5e0!3m2!1sen!2sus!4v1705795200000" height="400"></iframe>

           <div className="flex flex-col gap-4 md:flex-row mt-8">
  {/* Mail Button */}
  <Link
    href="mailto:business@rentprompts.com"
    target="_blank"
    className="flex items-center gap-3 rounded-md p-4 w-full bg-primary text-primary-foreground duration-150 transition-colors"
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
