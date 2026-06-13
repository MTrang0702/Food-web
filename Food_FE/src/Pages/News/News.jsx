import { productImageUrl } from "../../Components/Common/imageUrl";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./News.css";
import axiosInstance from "../../api/axiosConfig";
import { formatDate, formatTime } from "../../Components/Common/finance";
import OptimizedImage from "../../Components/Common/OptimizedImage";
export default function News() {
  const [Data, setData] = useState([]);
  const [, setError] = useState();
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(6);
  const moreInfo = () => {
    setVisibleCount((prevVisibleCount) => prevVisibleCount + 3);
  };
  const lessInfo = () => {
    setVisibleCount(6);
  };
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axiosInstance.get("/Tintuc");
        setData(response.data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    return () => {};
  }, []);

  return (
    <div>
      <div className="news py-11">
        <div className="news-wrapper px-[15px] max-w-[1200px] mx-auto">
          <div className="w-full">
            <div className="box w-full">
              <div className="mid-title mb-5 w-auto relative">
                <h1 className="text-[45px] leading-[55px] font-bold text-left text-[#5d4037]">
                  TIN TỨC
                </h1>
              </div>
              <div className="mid-content">
                <div className="flex flex-wrap mx-[-15px] justify-center">
                  {(loading ? Array.from({ length: visibleCount }) : Data.slice(0, visibleCount)).map((item, index) => (
                    <div className="w-full sm:w-1/2 md:w-1/3 lg:w-1/3 p-2.5">
                      <div className="news-item mb-[30px]">
                        <div className="img-news pt-[66.666666%] relative overflow-hidden mb-2.5">
                          {loading ? (
                            <div className="absolute top-0 left-0 w-full h-full bg-highlands-tan/60 animate-pulse" />
                          ) : (
                            <Link to={`/news/${item.idTintuc}`} className="absolute inset-0 block transition">
                              <OptimizedImage
                                src={productImageUrl(item.hinhanh)}
                                alt={item?.name || ""}
                                className="absolute top-0 left-0 w-full h-full object-cover transition"
                                loading="lazy"
                              />
                            </Link>
                          )}
                        </div>
                        <div className="tent mb-[5px]">
                          <h3 className="font-bold">
                            {loading ? (
                              <span className="block h-4 w-4/5 bg-highlands-tan/60 rounded animate-pulse" />
                            ) : (
                              <Link to={`/news/${item.idTintuc}`} className="block text-sm h-44px overflow-hidden hover:text-[#d81b60] transition">
                                {item.name}
                              </Link>
                            )}
                          </h3>
                        </div>
                        <div className="date text-[13px] leading-[21px] text-[#888888]">
                          <span>
                            {loading ? (
                              <span className="inline-block h-3 w-28 bg-highlands-tan/60 rounded align-middle animate-pulse" />
                            ) : (
                              <>
                                {formatDate(item.day)}, {formatTime(item.hour)}
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {!loading && visibleCount < Data.length && (
                    <div
                      className="mt-[22px] flex items-center justify-center hover:text-white hover:border-[#d81b60] hover:bg-[#d81b60]  text-[12px] leading-5 border-[1px] border-solid border-[#d68c5c] py-[7px] px-[70px] rounded-[5px] text-[#d68c5c] uppercase transition"
                      onClick={moreInfo}
                    >
                      <p className="text-base font-normal  text-more">
                        Xem thêm
                      </p>
                    </div>
                  )}

                  {!loading && visibleCount >= Data.length && (
                    <div
                      className="mt-[22px] flex items-center justify-center hover:text-white hover:border-[#d81b60] hover:bg-[#d81b60]  text-[12px] leading-5 border-[1px] border-solid border-[#d68c5c] py-[7px] px-[70px] rounded-[5px] text-[#d68c5c] uppercase transition"
                      onClick={lessInfo}
                    >
                      <p className="text-base font-normal  text-more">
                        Thu gọn
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
