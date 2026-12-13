import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/axios";
import { Button } from "./ui/button";
import { Card, Input } from "./ui/primitives";

export function AddTask({ onTaskAdded }) {
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      toast.error("Bạn cần nhập nội dung của nhiệm vụ.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/tasks", { title: trimmed });
      toast.success(`Nhiệm vụ "${trimmed}" đã được thêm vào.`);
      setTitle("");
      onTaskAdded();
    } catch (error) {
      if (error.response?.status !== 401) {
        console.error("Lỗi khi thêm nhiệm vụ:", error);
        toast.error("Lỗi xảy ra khi thêm nhiệm vụ mới.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="p-4 sm:p-5">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <Input
          type="text"
          placeholder="Cần phải làm gì hôm nay?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={submitting}
          className="h-11 bg-slate-50/70"
        />
        <Button
          type="submit"
          disabled={submitting || !title.trim()}
          className="h-11 px-5 shrink-0"
        >
          <Plus className="size-4" />
          Thêm
        </Button>
      </form>
    </Card>
  );
}
