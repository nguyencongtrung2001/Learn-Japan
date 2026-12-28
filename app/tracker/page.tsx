import { MonthlyTracker } from "@/components/folder/monthly-tracker";

export default function TrackerPage() {
  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] max-h-[calc(100dvh-4rem)] max-w-5xl items-center overflow-hidden px-4 py-3 sm:py-4">
      <div className="w-full">
        <MonthlyTracker />
      </div>
    </div>
  );
}
