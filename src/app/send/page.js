import NFTDisplayWrapper from "../components/NFTDisplay/NFTDisplayWrapper";
import "./send.css";

export default function SendPage() {
  return (
    <div className="send-page">
      <div className="container">
        <h2 className="send-title text-2xl font-semibold mb-6 text-center">
          Wishing Warm Holidays
        </h2>
        <NFTDisplayWrapper />
      </div>
    </div>
  );
}