import { writeFileSync } from "node:fs";
import path from "node:path";
import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { SimulationDocument } from "../src/app/internal/simulator/SimulationDocument";
import { tunonMontrealSample, tunonSevilleSample } from "../src/app/internal/simulator/sample-scenarios";

const outDir = process.env.PDF_OUT_DIR ?? "/opt/cursor/artifacts";
const logos = {
  white: path.join(process.cwd(), "public/Assets/Brand/ami-logo-white.png"),
  black: path.join(process.cwd(), "public/Assets/Brand/ami-logo-black.png"),
};

async function writeSample(name: string, data: ReturnType<typeof tunonMontrealSample>) {
  const buffer = await renderToBuffer(<SimulationDocument data={data} logos={logos} />);
  const file = path.join(outDir, name);
  writeFileSync(file, buffer);
  console.log(`${file} ${buffer.length} bytes`);
}

async function main() {
  await writeSample("tunon-montreal.pdf", tunonMontrealSample({ masterclass: true }));
  await writeSample("tunon-seville.pdf", tunonSevilleSample());
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
