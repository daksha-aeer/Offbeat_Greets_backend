export default function SendPage() {
  return (
    <main className="min-h-screen bg-[#9CE8BA]">
      {/* Top spacer to ensure area under navbar matches page background */}
      <div className="h-4 bg-[#9CE8BA]" />
      <div className="mx-auto max-w-5xl">
        {/* Heading aligned with cards container */}
        <section className="text-[#F94001] my-10">
          <h1 className="text-5xl font-semibold">Wishing Warm Holidays</h1>
        </section>

        {/* Cards */}
        <section className="pb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 place-items-center">
          {/* Card 1 */}
          <div className="w-full max-w-[300px] rounded-xl bg-white/30 border border-white/50 shadow-sm p-7">
            <div className="rounded-lg overflow-hidden bg-white/70 border border-white p-3">
              <img
                src="https://lavender-rare-trout-340.mypinata.cloud/ipfs/QmXr7Ci1DWeeYzrBRvpBip46FPuePdkJwJeb44ijz6V25B"
                alt="Holiday Dog Card"
                className="w-full h-auto object-contain"
              />
            </div>
            <div className="flex items-center justify-between mt-4">
              <span className="text-[#08514A] text-xs tracking-wide">.15 MATIC</span>
              <button className="bg-[#08514A] text-[#EEC404] text-xs tracking-wide px-4 py-1 rounded-md hover:brightness-110 transition">
                Send Now
              </button>
            </div>
          </div>

          {/* Card 2 */}
          <div className="w-full max-w-[300px] rounded-xl bg-white/30 border border-white/50 shadow-sm p-7">
            <div className="rounded-lg overflow-hidden bg-white/70 border border-white p-3">
              <img
                src="https://lavender-rare-trout-340.mypinata.cloud/ipfs/bafybeig2wvvckrlcrc4hcaar2yob3p3e7e6or57o56nzcchsd4pj7m7z3a"
                alt="Holiday Tree Card"
                className="w-full h-auto object-contain"
              />
            </div>
            <div className="flex items-center justify-between mt-4">
              <span className="text-[#08514A] text-xs tracking-wide">.15 MATIC</span>
              <button className="bg-[#08514A] text-[#EEC404] text-xs tracking-wide px-4 py-1 rounded-md hover:brightness-110 transition">
                Send Now
              </button>
            </div>
          </div>
          </div>
        </section>
      </div>
    </main>
  );
}


