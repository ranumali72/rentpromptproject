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
    <section className="p-4 md:p-6 lg:py-16">
      <div className=" py-10 rounded-xl mx-auto text-center" >
        <div className="gap-x-6 gap-y-6 flex flex-col md:flex-row items-start ">

          <div className="w-full md:w-1/2 h-fit bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 p-5 rounded-xl hover:border-gray-300">
            <h2
              color="blue-gray"
              className="mb-4 !text-3xl lg:!text-4xl font-bold tracking-tight"
            >
              Contact us
              {/* We&apos;re Here to Help */}
            </h2>
            <iframe className="mt-10 h-60 w-full"
               id="gmap_canvas" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d316.155237526922!2d75.88259669549066!3d22.761999986593455!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x804f412bcded6bb5%3A0x774865efae79f015!2sEstancia%20%3B%20The%20pro-working%20space!5e0!3m2!1sen!2sin!4v1743575237738!5m2!1sen!2sin"></iframe>

            <div className="flex flex-col gap-6 md:flex-row mt-8">
                <Link href="mailto:business@rentprompts.com" className="bg-indigo-800 flex gap-3 m-auto rounded-lg py-3 px-5 cursor-pointer w-full" target="_blank">
                    <MailOpenIcon className="w-10 h-10" />
                    <div className="flex flex-col items-start">
                      <h2>
                        <span className="inline-flex font-semibold bg-clip-text text-transparent text-white">
                          Mail
                        </span>
                      </h2>
                      <span className="text-sm text-muted-foreground break-words overflow-wrap break-word"
                        style={{ wordBreak: "break-word" }}>
                        business@rentprompts.com
                      </span>
                    </div>
                </Link>
              <Link href="https://discord.gg/kPkYbzMvN3" target="_blank" className="bg-indigo-800 flex gap-3 rounded-lg py-3 px-5 w-full">
                <BookOpen className="w-10 h-10"  />

                <div className="flex flex-col items-start">
                  <h2>
                    <span className="inline-flex font-semibold bg-clip-text text-transparent text-white ">
                      For Enquiry
                    </span>
                  </h2>
                  <span

                    className="text-sm text-muted-foreground hover:text-indigo-500"
                  >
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
