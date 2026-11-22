// The rich text editor wraps react-quill so it loads in the browser
"use client";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";
const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });
export default function RichText({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div id={id} className="mb-3 bg-white">
      <ReactQuill theme="snow" value={value} onChange={onChange} />
    </div>
  );
}
