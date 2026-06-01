"use client";

interface FormData {
  bookTitle: string;
  author: string;
  startPage: string;
  endPage: string;
}

interface Props {
  data: FormData;
  onChange: (data: FormData) => void;
  errors: Partial<Record<keyof FormData, string>>;
}

export default function ReadingForm({ data, onChange, errors }: Props) {
  function set(field: keyof FormData, value: string) {
    onChange({ ...data, [field]: value });
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="sm:col-span-2">
        <label className="label" htmlFor="bookTitle">
          📖 Book Title <span className="text-red-400">*</span>
        </label>
        <input
          id="bookTitle"
          className="input-field"
          placeholder="e.g. Charlotte's Web"
          value={data.bookTitle}
          onChange={(e) => set("bookTitle", e.target.value)}
        />
        {errors.bookTitle && (
          <p className="text-red-500 text-sm mt-1">{errors.bookTitle}</p>
        )}
      </div>

      <div className="sm:col-span-2">
        <label className="label" htmlFor="author">
          ✍️ Author
        </label>
        <input
          id="author"
          className="input-field"
          placeholder="e.g. E.B. White"
          value={data.author}
          onChange={(e) => set("author", e.target.value)}
        />
      </div>

      <div>
        <label className="label" htmlFor="startPage">
          Starting Page
        </label>
        <input
          id="startPage"
          type="number"
          min="0"
          className="input-field"
          placeholder="1"
          value={data.startPage}
          onChange={(e) => set("startPage", e.target.value)}
        />
      </div>

      <div>
        <label className="label" htmlFor="endPage">
          Ending Page
        </label>
        <input
          id="endPage"
          type="number"
          min="0"
          className="input-field"
          placeholder="20"
          value={data.endPage}
          onChange={(e) => set("endPage", e.target.value)}
        />
        {errors.endPage && (
          <p className="text-red-500 text-sm mt-1">{errors.endPage}</p>
        )}
      </div>
    </div>
  );
}
