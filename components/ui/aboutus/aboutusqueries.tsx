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
  // return (
  //   <>
  //     <MaxWidthWrapper className="px-5">
  //       <div
  //         id="connect-us"
  //         className="text-white flex flex-col items-center pt-20 sm:justify-center sm:pt-0"
  //       >
  //         <div className="my-4 md:my-8 mb-12 text-center"></div>
  //         <div className="grid grid-cols-1 md:flex md:flex-row gap-6 w-full">
  //           {/* First Column: Form (8/12 width on medium screens and above) */}
  //           <div className="relative w-full md:w-8/12 mx-auto bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-lg border-2 border-muted-foreground hover:border-gray-300 shadow-[20px_0_20px_20px] shadow-slate-500/10 dark:shadow-white/20 rounded-md border-white/20 border-l-white/20 border-r-white/20 sm:shadow-sm lg:shadow-none">
  //             {/* <div className="relative -mb-px h-px w-full bg-gradient-to-r from-transparent via-sky-300 to-transparent"></div> */}
  //             {/* <GetInTouch showFields={showFields}/> */}
  //             <QuerieForm/>
  //           </div>
  //           {/* Second Column: Image (4/12 width on medium screens and above) */}
  //           <div className="relative md:md:w-4/12 w-full mx-auto bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-lg border-2 border-muted-foreground hover:border-gray-300 sm:border-t-white/20 shadow-[20px_0_20px_20px] shadow-slate-500/10 dark:shadow-white/20 rounded-lg border-white/20 border-l-white/20 border-r-white/20 sm:shadow-sm lg:shadow-none">
  //             {/* <!-- Add your image here --> */}
  //             <div className="w-3/4 h-full m-auto py-4 md:py-8">
  //               <div className="mb-3">
  //                 <h2 className="text-3xl font-bold tracking-tight sm:text-3xl text-center mb-8">
  //                   Connect to us
  //                 </h2>
  //               </div>
  //               <div className="mb-3">
  //                 <Link href="mailto:business@rentprompts.com" target="_blank">
  //                   <div className="bg-indigo-800 flex gap-3 m-auto rounded-lg py-5 px-5 cursor-pointer">
  //                     <MailOpenIcon width={20} height={29} />
  //                     <div className="flex flex-col">
  //                       <h2>
  //                         <span className="inline-flex font-semibold bg-clip-text text-transparent text-white">
  //                           Mail
  //                         </span>
  //                       </h2>
  //                       <span className="text-sm text-muted-foreground break-words overflow-wrap break-word"
  //                        style={{ wordBreak: "break-word" }}>
  //                         business@rentprompts.com
  //                       </span>
  //                     </div>
  //                   </div>
  //                 </Link>
  //               </div>
  //               <div className="mb-3">
  //                 <div className="bg-indigo-800 flex gap-3 m-auto rounded-lg py-5 px-5">
  //                   <MapPin width={40} height={32} />
  //                   <div className="flex flex-col">
  //                     <h2>
  //                       <span className="inline-flex  font-semibold bg-clip-text text-transparent text-white ">
  //                         Address
  //                       </span>
  //                     </h2>
  //                     <p className="text-sm text-muted-foreground">
  //                       VF-29, Treasure Town, IDA State, Indore,
  //                       MP, India - 452012
  //                     </p>
  //                   </div>
  //                 </div>
  //               </div>
  //               <Link  href="https://discord.gg/kPkYbzMvN3" target="_blank" className="bg-indigo-800 flex gap-3 m-auto rounded-lg py-5 px-5">
  //                 <BookOpen width={24} height={32} />

  //                 <div className="flex flex-col">
  //                   <h2>
  //                     <span className="inline-flex font-semibold bg-clip-text text-transparent text-white ">
  //                       For Enquiry
  //                     </span>
  //                   </h2>
  //                   <span

  //                     className="text-sm text-muted-foreground hover:text-indigo-500"
  //                   >
  //                     Join Discord
  //                   </span>
  //                 </div>
  //               </Link>
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //     </MaxWidthWrapper>
  //   </>
  // );r

  return (
    <section className="bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 px-8 py-8 lg:py-16">
      <div className=" py-10 rounded-xl  container mx-auto text-center" >
        <div className="  gap-x-6 gap-y-6 flex flex-col md:flex-row items-start ">

          <div className="md:w-1/2 h-fit bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 p-5 rounded-xl hover:border-gray-300">
            <Label
              color="blue-gray"
              className="mb-4 !text-3xl lg:!text-5xl"
            >
              Contact us
              {/* We&apos;re Here to Help */}
            </Label>
            <iframe className="mt-10 h-80"
              width="530" height="400" id="gmap_canvas" src="https://maps.google.com/maps?width=520&amp;height=400&amp;hl=en&amp;q=VF-29,%20Treasure%20Town,IDA%20State%20Indore+(Rentprompts)&amp;t=&amp;z=13&amp;ie=UTF8&amp;iwloc=B&amp;output=embed"></iframe>

            <div className="flex flex-row mt-8">
              <div>
                <Link href="mailto:business@rentprompts.com" target="_blank">
                  <div className="bg-indigo-800 flex gap-3 m-auto rounded-lg py-5 px-5 cursor-pointer">
                    <MailOpenIcon width={20} height={29} />
                    <div className="flex flex-col">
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
                  </div>
                </Link>
              </div>
              <Link href="https://discord.gg/kPkYbzMvN3" target="_blank" className="bg-indigo-800 flex ml-12 w-60 gap-3 rounded-lg py-5 px-5">
                <BookOpen width={24} height={32} />

                <div className="flex flex-col">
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
          <form
            action="#"
            className="flex p-5 ml-10 bg-gradient-to-bl from-indigo-950 via-indigo-900 to-indigo-950 flex-col gap-3 justify-center md:w-1/2 rounded-xl hover:border-gray-300 "
          >
            <Label
              color="blue-gray"
              className="mb-4 !text-3xl lg:!text-5xl"
            >
              Write to us
              {/* We&apos;re Here to Help */}
            </Label>
            <Label

              className=" flex justify-center text-left !font-semibold !text-white pt-10"
            >
              Select Options for Business Engagement
            </Label>

            <div className="grid grid-cols-2 gap-4 mt-5">
              <div>
                <Label
                  className="mb-2 flex text-left font-medium !text-white"
                >
                  First Name
                </Label>
                <Input
                  color="gray"

                  placeholder="First Name"
                  name="first-name"
                  className="focus:border-t-gray-900"

                />
              </div>
              <div>
                <Label

                  className="mb-2 flex text-left font-medium !text-white"
                >
                  Last Name
                </Label>
                <Input
                  color="gray"

                  placeholder="Last Name"
                  name="last-name"
                  className="focus:border-t-gray-900"

                />
              </div>
            </div>
            <div>
              <Label

                className="mb-2 flex text-left font-medium !text-white"
              >
                Your Email
              </Label>
              <Input
                color="gray"

                placeholder="name@email.com"
                name="email"
                className="focus:border-t-gray-900"

              />
            </div>
            <div>
              <Label

                className="mb-2 flex text-left font-medium !text-white"
              >
                Your Message
              </Label>
              <Textarea
                rows={6}
                color="gray"
                placeholder="Message"
                name="message"
                className="focus:border-t-gray-900"

              />
            </div>
            <Button className="w-full" color="gray">
              Send message
            </Button>
          </form>
        </div>
      </div>
    </section>
  );


};
export default AboutUsQueries;
