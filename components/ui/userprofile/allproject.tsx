"use client"

import Image from "next/image"

const AllProject = ()=>{
    return(
        <>
        <div className="bg-card rounded-xl px-4 py-10 my-4">
        <div className="mb-8 w-full">
                      <p className="text-xl font-bold text-navy-700 dark:text-white">
                        All projects
                      </p>
                      <p className="mt-2 text-base text-gray-600">
                        Here you can find more details about your projects. Keep
                        you user engaged by providing meaningful information.
                      </p>
                    </div>
                    <div className="flex w-full items-center justify-between rounded-2xl p-3 bg-[#FFFFFF0F]">
                      <div className="flex items-center">
                        <div className="">
                          <Image
                            width="2"
                            height="20"
                            className="h-[100%] w-[100%] rounded-lg"
                            src="/img/community3.jpg"
                            alt=""

                          />
                        </div>
                        <div className="ml-4">
                          <p className="text-base font-medium text-navy-700 dark:text-white">
                            Technology behind the Blockchain
                          </p>
                          <p className="mt-2 text-sm text-gray-600">
                            Project #1 .
                            <a
                              className="ml-1 font-medium text-brand-500 hover:text-brand-500 dark:text-white"
                              href=" "
                            >
                              See product details
                            </a>
                          </p>
                        </div>
                      </div>
                    </div>
                    
                  </div>
        </>
    )
}
export default AllProject