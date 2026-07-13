<div className="relative h-48 sm:h-60 overflow-hidden">
            <Image
              src={currentImage || "/placeholder.svg"}
              alt={name}
              fill
              className="object-cover "
              // transition-transform duration-200 group-hover:scale-105
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />

            {/* Rating - Top right like PromptBase */}
            {rating && rating > 0 && (
              <div className="absolute top-2 left-2 z-10 flex items-center gap-1 bg-black/50 backdrop-blur-sm rounded px-2 py-1">
                <span className="font-medium text-white text-xs">
                  {rating.toFixed(1)}
                </span>
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              </div>
            )}

            {/* Like Button - Bottom left corner */}
            {isProd && (
              <button
                onClick={handleLike}
                disabled={loading}
                className={cn(
                  "absolute bottom-3 left-3 z-10 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-all duration-200",
                  "bg-black/70 backdrop-blur-sm hover:bg-black/80",
                  isLiked ? "text-red-500" : "text-white",
                  loading && "opacity-50 cursor-not-allowed"
                )}
              >
                <Heart className={cn("w-3 h-3", isLiked && "fill-red-500 text-red-500")} />
                <span className="font-medium">{likeCount}</span>
              </button>
            )}
            {isBlog && createdAt && (
              <span
                className={cn(
                  "absolute bottom-2 left-2 z-10 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-all duration-200 bg-accent/70 backdrop-blur-sm hover:bg-accent/80"
                )}
              >
                <span className="font-medium">
                  {new Date(createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "2-digit",
                    year: "numeric",
                  })}{" "}{time &&  ` - ${time} mins`}
                </span>
              </span>
            )}

            {/* Info Icon - Top right corner (appears on hover) - HIDDEN */}
            <div
              className={cn(
                "absolute top-2 right-2 sm:top-3 sm:right-3 z-50 transition-all duration-200 !hidden"
              )}
            >
              {/* onOpenChange={handleOpenChange}, for future use */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    className="flex items-center justify-center w-5 h-5 sm:w-7 sm:h-7 backdrop-blur-sm rounded-full transition-all text-secondary bg-secondary-foreground hover:scale-105 duration-100 flex-shrink-0 z-50 relative"
                  >
                    <span className="material-icons font-bold text-xs sm:text-sm leading-none flex items-center justify-center">i</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  align="center"
                  className="max-w-[280px] sm:max-w-xs min-w-[250px] sm:min-w-60 px-3 sm:px-5 pt-3 sm:pt-5 pb-2 text-muted-foreground bg-background border-2 border-border"
                  sideOffset={10}
                >
                  <div className="max-h-96 overflow-y-auto no-scrollbar">
                    {/* Tooltip content loader */}
                    {/* {tooltipContentLoader ? (
                    <div className="flex space-x-1">
                       
                      {[0, 1, 2].map((i) => (
                        <div
                          key={i}
                          className="w-2 h-2 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"
                          style={{
                            animation: `bounce 1.4s ease-in-out ${i * 0.16}s infinite both`,
                          }}
                        />
                      ))}
                    </div>
                  ) : ( */}
                    {/* <TooltipArrow className="bg-red-500" /> */}
                    <div className="space-y-1 mb-4">
                      {name && (
                        <h3 className="text-lg text-secondary-foreground font-bold capitalize">
                          {name}
                        </h3>
                      )}
                      {creator?.user_name && (
                        <p className="text-sm opacity-90">
                          Creator: {creator.user_name}
                        </p>
                      )}
                    </div>

                    {organization && (
                      <div className="text-sm mb-1">
                        <span className="text-secondary-foreground">
                          Organization:{" "}
                        </span>
                        <span className="text-muted-foreground">
                          {organization}
                        </span>
                      </div>
                    )}

                    {modelName && (
                      <div className="text-sm mb-1">
                        <span className="text-secondary-foreground">
                          Model Name:{" "}
                        </span>
                        <span className="text-muted-foreground">
                          {modelName}
                        </span>
                      </div>
                    )}

                    {modelType && (
                      <div className="text-sm">
                        <span className="text-secondary-foreground">
                          Model Type:{" "}
                        </span>
                        <span className="text-muted-foreground">
                          {modelType}
                        </span>
                      </div>
                    )}

                    {description && (
                      <p className="text-sm text-muted-foreground mb-4 mt-2">
                        {description.charAt(0).toUpperCase() +
                          description.slice(1)}
                      </p>
                    )}

                    {/* Info Sections */}
                    <div className="space-y-2 mb-4 text-sm">
                      {createdAt && (
                        <div>
                          <span className="text-secondary-foreground">
                            Date Added:{" "}
                          </span>
                          <span className="text-muted-foreground">
                            {new Date(createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "2-digit",
                              year: "numeric",
                            })}{time &&  ` - ${time} mins`}
                          </span>
                        </div>
                      )}

                      {tags && tags.length > 0 && (
                        <div>
                          <span className="text-secondary-foreground">
                            Tags:{" "}
                          </span>
                          <span className="text-muted-foreground">
                            {tags.join(", ")}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  {/* )} */}
                </TooltipContent>
              </Tooltip>
            </div>

          {/* Content Section - 25% of card height */}
          <div className="px-4 pt-3 pb-3 sm:p-4 space-y-2 sm:space-y-3 w-full max-w-full overflow-hidden min-w-0">
            {/* Model/Category Label */}
            <div className="w-full flex items-start justify-between px-0 min-w-0 overflow-hidden">
              {/* Also used if we have to display organization */}
              {modelName && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="border-none capitalize text-xs px-1 py-1 flex-shrink-0"
                >
                  {modelName}
                </Button>
              )}

              {organization && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="border-none capitalize text-xs px-1 py-1 flex-shrink-0"
                >
                  {organization}
                </Button>
              )}

              <Badge
              className="rounded-full px-4 py-1.5 text-sm font-medium shadow-sm"
              variant="outline"
            >
              {modelType || categoryLabel || "General"}
            </Badge>

            {/* Product Name */}
            <h3
              className={`font-bold text-sm sm:text-base text-foreground ${isBlog ? "line-clamp-2" : "line-clamp-1"} capitalize`}
            >
              {name}
            </h3>

            {/* Price Badge */}
            <div
              className={`flex items-center justify-between w-full max-w-full overflow-hidden min-w-0`}
            >
              {showCostInfo && (
                <div className="flex items-center flex-shrink-0 max-w-[50%] overflow-hidden min-w-0">
                  {finalPrice === 0 ? (
                    <span className="inline-flex items-center px-1 py-1 rounded text-xs font-bold bg-green-100 text-green-200 dark:bg-green-900 dark:text-green-200">
                      FREE
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-1 py-1 rounded text-xs font-bold border-[1px] border-border/80 text-muted-foreground">
                      <Image
                        // src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                        src="https://static.vecteezy.com/system/resources/previews/019/006/896/non_2x/gold-coin-icon-png.png"
                        alt="Coin"
                        width={10}
                        height={10}
                      />
                      {finalPrice % 1 !== 0 &&
                      finalPrice.toString().split(".")[1].length > 5
                        ? finalPrice.toFixed(5)
                        : finalPrice}
                    </span>
                  )}
                </div>
              )}
              {(isProd || isModel) && (
                <Badge
              className="rounded-full px-4 py-1.5 text-sm font-medium shadow-sm"
              variant="secondary"
            >
              <span className="text-primary mr-1">✦</span> Try
            </Badge>
              )}
            </div>
          </div>
          </div>
          </div>