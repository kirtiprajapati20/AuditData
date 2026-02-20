import { Field, ErrorMessage } from "formik";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
const InputField = ({
  name,
  as = "input",
  type = "text",
  placeholder = "",
  className = "",
  label,
  disabled = false,
  children,
  ...props
}) => {
  const isSelect = as === "select";

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={name}
          className="block mb-1 text-gray-700 font-medium"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <Field
          as={as}
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          disabled={disabled}
          {...props}
          className={`
            w-full px-3 py-2 rounded-lg border border-gray-300
            focus:ring-2 focus:ring-blue-500 focus:outline-none
            ${isSelect ? "appearance-none pr-10" : ""}
            ${className}
          `}
        >
          {children}
        </Field>

        {/* Custom dropdown arrow */}
        {isSelect && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
            <ExpandMoreIcon />
          </span>
        )}
      </div>

      <ErrorMessage
        name={name}
        component="p"
        className="mt-1 text-sm text-red-500"
      />
    </div>
  );
};

export default InputField;
