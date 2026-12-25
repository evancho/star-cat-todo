import Modal from "./Modal";

export interface CelebrationData {
  gained: number;
  level: number;
  expLeft: number;
  leveledUp: boolean;
  title: string;
  line: string;
  img: string;
}

interface Props {
  data: CelebrationData | null;
  onClose: () => void;
}

export default function CelebrationModal({ data, onClose }: Props) {
  return (
    <Modal open={data !== null} onClose={onClose} labelledBy="celebration-title" className="p-6 text-center">
      {data && (
        <>
          <img
            src={data.img}
            alt="完成任務的貓咪"
            className="mx-auto h-32 w-32 object-contain"
          />
          <h2 id="celebration-title" className="mt-2 text-xl font-extrabold">
            完成任務！ +{data.gained} ⭐
          </h2>
          {data.leveledUp && (
            <div
              className="mt-2 inline-block rounded-full px-3 py-1 text-sm font-bold text-white"
              style={{ background: "var(--primary)" }}
            >
              🎉 升級！Lv.{data.level} {data.title}
            </div>
          )}
          <p className="mt-2 text-sm opacity-70">
            距離 Lv.{data.level + 1} 還差 {data.expLeft} EXP
          </p>
          <p className="mt-3 text-sm font-medium" style={{ color: "var(--primary)" }}>
            {data.line}
          </p>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="mt-4 w-full rounded-full py-3 text-base font-bold text-white"
            style={{ background: "var(--primary)" }}
          >
            太棒了！
          </button>
        </>
      )}
    </Modal>
  );
}