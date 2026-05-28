import React from "react";
import { useState } from "react";

function Pagination({
  postPerPage,
  totalPosts,
  paginate,
  currentPage,
  setCurrentPage,
  disablePrevious,
  setDisablePrevious,
  disableNext,
  setDisableNext,
  currentPostInPage
}: any) {

  const pageNumbers: any = [];
  // const [getPaginationNumber, setGetPaginationNumber] = useState(0);
  for (let i = 1; i <= Math.ceil(totalPosts / postPerPage); i++) {
    pageNumbers.push(i);
  }
  const goPrevious = () => {
    setDisableNext(false);
    let currentPageInPagination;
    if (currentPage > 1) {
      setDisablePrevious(false);
      currentPageInPagination = currentPage - 1;
      if (currentPageInPagination <= 1) {
        setDisablePrevious(true);
      }
    } else {
      currentPageInPagination = 1;
      setDisablePrevious(true);
    }
    // pageNumbers?.map((number: any) => {
    //   if (number > 5 && getPaginationNumber !== 0) {
    //     let increasePagination = getPaginationNumber;

    //     increasePagination--;

    //     setGetPaginationNumber(increasePagination);
    //   }
    // });

    setCurrentPage(currentPageInPagination);
  };

  const goNext = () => {
    setDisablePrevious(false);
    let currentPageInPagination;
    if (currentPage * postPerPage >= totalPosts) {
      currentPageInPagination = currentPage;
      setDisableNext(true);
    } else {
      currentPageInPagination = currentPage + 1;
      setDisableNext(false);
      if (currentPageInPagination * postPerPage >= totalPosts) {
        setDisableNext(true);
      }
    }
    
    setCurrentPage(currentPageInPagination);
    // pageNumbers?.map((number: any) => {
    //   if (number > 5 && getPaginationNumber <= number) {
    //     let increasePagination = getPaginationNumber;
    //     increasePagination++;
    //     setGetPaginationNumber(increasePagination);
    //   }
    // });
  };
  function classNames(...classes: any) {
    return classes.filter(Boolean).join(" ");
  }

  const getVisiblePages = () => {

    if (pageNumbers.length <= 5) {
      return pageNumbers;
    }

    if (currentPage <= 3) {
      return [1, 2, 3, 4, 5];
    }

    if (currentPage >= pageNumbers.length - 2) {
      return pageNumbers.slice(-5);
    }

    return [
      currentPage - 2,
      currentPage - 1,
      currentPage,
      currentPage + 1,
      currentPage + 2,
    ];
  };

  const visiblePages = getVisiblePages();

  return (
    <div>
      <div className="  flex items-center justify-between  border-gray-200 sm:px-6">
        <div className="flex-1 flex justify-between sm:hidden">
          <a
            href="#"
            className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            {" "}
            Previous{" "}
          </a>
          <a
            href="#"
            className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            {" "}
            Next{" "}
          </a>
        </div>
        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-700 m-0">
              Showing{" "}
              <span className="font-bold text-primary-800">{(currentPage - 1) * postPerPage + 1}</span>
              {" "}to{" "}
              <span className="font-bold text-primary-800">
                {Math.min(currentPage * postPerPage, totalPosts) ? Math.min(currentPage * postPerPage, totalPosts) : "0"}
              </span>
              {" "}of{" "}
              <span className="font-bold text-primary-800">{totalPosts ? totalPosts : "0"}</span>
              {" "}results
            </p>

          </div>
          <div>
            <div className="overflow-x-auto max-w-full">
              <nav
                className="relative z-0 ml-2 inline-flex rounded-md shadow-sm -space-x-px whitespace-nowrap"
                aria-label="Pagination"
              >
                <a
                  href="#"
                  onClick={goPrevious}
                  className={
                    disablePrevious
                      ? "relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-grey-100 text-sm font-medium text-gray-300 hover:bg-gray-50"
                      : "relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                  }
                >
                  <span className="sr-only">Previous</span>

                  <svg
                    className="h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" />
                  </svg>
                </a>
                {
                  visiblePages?.map((number: number) => (
                    <button
                      key={number}
                      type="button"
                      onClick={() => paginate(number)}
                      className="bg-white border-gray-300 text-gray-500 hover:bg-gray-50 inline-flex relative items-center px-4 py-2 border text-sm font-medium"
                      // className={
                      //   currentPage === number
                      //     ? "bg-primary-500 border-gray-300 text-white inline-flex relative items-center px-4 py-2 border text-sm font-medium"
                      //     : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50 inline-flex relative items-center px-4 py-2 border text-sm font-medium"
                      // }
                    >
                      {number}
                    </button>
                  ))
                }
                {/* {
                visiblePages?.map((number: number) => (
                  <a
                    key={number}
                    onClick={() => paginate(number)}
                    href="#"
                    className={
                      currentPage === number
                        ? "bg-primary-500 border-gray-300 text-white inline-flex relative items-center px-4 py-2 border text-sm font-medium"
                        : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50 inline-flex relative items-center px-4 py-2 border text-sm font-medium"
                    }
                  >
                    {number}
                  </a>
                ))
              } */}

                {/* {pageNumbers?.map((number: any) =>
                number <= 5 ? (
                  <a
                    key={number}
                    onClick={() => paginate(number + getPaginationNumber)}
                    href="#"
                    className={
                      currentPage === number + getPaginationNumber
                        ? "bg-primary-500 border-gray-300 text-white  hidden md:inline-flex relative items-center px-4 py-2 border text-sm font-medium"
                        : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50 hidden md:inline-flex relative items-center px-4 py-2 border text-sm font-medium"
                    }
                  >
                    {number + getPaginationNumber}
                  </a>
                ) : null
              )} */}
                <a
                  href="#"
                  onClick={goNext}
                  className={
                    disableNext
                      ? "relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-grey-100 text-sm font-medium text-gray-300 hover:bg-gray-50 pointer-events-none"
                      : "relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                  }
                >
                  <span className="sr-only">Next</span>

                  <svg
                    className="h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" />
                  </svg>
                </a>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Pagination;
