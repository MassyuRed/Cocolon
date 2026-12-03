import React from "react";

import PieceScreenIntro from "../piece/PieceScreenIntro";

export default function NexusHeader({ titleRef, colors, ui }) {
  return <PieceScreenIntro titleRef={titleRef} colors={colors} ui={ui} />;
}
