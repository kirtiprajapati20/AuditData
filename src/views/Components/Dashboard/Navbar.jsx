import { useState } from "react";


const Navbar = ({ tabs, setActiveTab, activeTab }) => {
    return (
        <>
            <div className="pt-[40px]">
                <div className="w-full max-w-xl mx-auto mt-4">
                    <div className="flex justify-around border-b border-gray-300 relative">
                        {tabs.map((tab, index) => (
                            <button
                                key={index}
                                onClick={() => setActiveTab(index)}
                                className={`
                            text-lg pb-3 transition-all duration-300 cursor-pointer 
                            ${activeTab === index ? "text-[#30cbb0] font-semibold" : "text-gray-500"}
                        `}
                            >
                                {tab}
                            </button>
                        ))}

                        <div
                            className="absolute bottom-0 h-[3px] bg-[#30cbb0] transition-all duration-300"
                            style={{
                                width: `${100 / tabs.length}%`,
                                left: `${activeTab * (100 / tabs.length)}%`,
                            }}
                        ></div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Navbar;
