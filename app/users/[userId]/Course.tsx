import coinImg from "../../../public/img/coin-png.png";
import Link from "next/link";
import React from "react";
import { MessageSquarePlus, Rocket, Dot } from "lucide-react";

const Course = ({courses, user}) => {

    return (
        <>
        <div className="flex gap-2 items-center">
            <Rocket className="w-5 h-5 sm:w-6 sm:h-6" />
            <div className="sm:text-3xl text-2xl font-medium">Courses</div>
          </div>
          {courses?.length !== 0 ? (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 md:gap-y-10 lg:gap-x-8">
              {courses?.map((course, i) => (
                <React.Fragment key={i}>
                  {course.status === "approved" && (
                  <Link href={"/academy"} >
                    <div className="flex justify-start gap-6" key={i}>
                      <div className="bg-indigo-700 w-full max-w-xs p-6 rounded-lg shadow-lg relative">
                        <div className="">
                          <div className="text-white text-2xl flex gap-1 font-semibold mb-2">
                            <img
                              src={coinImg.src}
                              width={30}
                              height={28}
                              alt=""
                            />
                            {course.cost}
                          </div>
                          <div className="text-white text-xl flex  font-semibold mb-2">
                            {`${course.title.substring(0, 25)}...`}
                          </div>
                        </div>

                        <h3 className="text-xl font-semibold text-white mb-2">
                          {`${course.description.substring(0, 30)}...`}
                        </h3>
                        <div className="flex justify-between mb-2">
                          <p>{course.type}</p>
                          <p>{course.level}</p>
                        </div>
                      </div>
                    </div>
                  </Link>
                  )}
                </React.Fragment>
              ))}
            </div>
          ) : (
            "No Courses yet."
          )}
       
          </>
    )
}

export default Course;