"use client"

import InfoBox from "./infobox"

const GeneralInfo = ()=>{
    return(
        <>
        <div className="bg-card rounded-xl px-4 py-10">
                    <div className=" mb-8 w-full ">
                      <h2 className="px-2 text-2xl font-bold text-navy-700 dark:text-white">
                        General Information
                      </h2>
                      <p className="mt-2 px-2 text-base font-normal text-white">
                        As we live, our hearts turn colder. Cause pain is what
                        we go through as we become older. We get insulted by
                        others, lose trust for those others. We get back stabbed
                        by friends. It becomes harder for us to give others a
                        hand. We get our heart broken by people we love, even
                        that we give them all...
                      </p>
                    </div>
                    {/* Cards */}
                   <InfoBox/>
                    
                  </div>
        </>
    )
}
export default GeneralInfo