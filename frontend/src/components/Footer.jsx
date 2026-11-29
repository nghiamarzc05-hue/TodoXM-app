export function Footer({ activeCount = 0, completeCount = 0 }) {
  if (activeCount + completeCount === 0) return null;

  return (
    <footer className="text-center text-xs text-slate-500 pt-2">
      {completeCount > 0 ? (
        <p>
          🎉 Tuyệt vời! Bạn đã hoàn thành <strong>{completeCount}</strong> việc
          {activeCount > 0
            ? `, còn ${activeCount} việc nữa thôi. Cố lên!`
            : "!"}
        </p>
      ) : (
        <p>
          Hãy bắt đầu làm <strong>{activeCount}</strong> nhiệm vụ nào!
        </p>
      )}
    </footer>
  );
}
