const baseStyles =
  "flex items-center justify-center transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";

const variants = {
  primary:
    "px-6 py-2 !rounded-xl w-48 bg-[#30cbb0] text-white hover:bg-[#28b9a0]",
  icon:
    "w-6 h-6 !rounded-full text-white",
};

const colors = {
  success: "bg-green-500 hover:bg-green-600",
  danger: "bg-red-500 hover:bg-red-600",
  primary: "bg-[#30cbb0] hover:bg-[#28b9a0]",
};

const PrimaryButton = ({
  children,
  onClick,
  type = "button",
  disabled = false,
  variant = "primary",
  color = "primary",
  className = "",
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${colors[color]} ${className}`}
    >
      {children}
    </button>
  );
};

export default PrimaryButton;
