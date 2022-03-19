import React from "react";

function Pagination({ postPerPage, totalPosts, paginate }: any) {
  const pageNumbers = [];
  for (let i = 1; i <= Math.ceil(totalPosts / postPerPage); i++) {
    pageNumbers.push(i);
  }
  return (
    <div>
      <nav className="border-t border-gray-200 px-8 flex items-center justify-center  sm:px-0">
        <div className="hidden md:-mt-px md:flex">
          {pageNumbers.map((number) => (
            <a
              key={number}
              onClick={() => paginate(number)}
              href="#"
              className="z-10 bg-indigo-50 border-indigo-300 hover:bg-indigo-200 m-2 text-indigo-600 relative inline-flex items-center px-4 py-2 border text-sm font-medium"
            >
              {number}
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default Pagination;
