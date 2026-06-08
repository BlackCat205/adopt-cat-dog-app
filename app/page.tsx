import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-10">
      <div className="mb-10 text-center">
        <div className="mb-3 text-5xl">🐱🐶</div>
        <h1 className="text-2xl font-bold text-stone-800">
          动保领养·内容小站
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-500">
          一起攒热点、找点子,
          <br />
          让更多猫狗被看见、被领养 🐾
        </p>
      </div>

      <div className="space-y-3">
        <Link
          href="/submit"
          className="block rounded-2xl bg-orange-500 px-6 py-5 text-center shadow-lg shadow-orange-200 transition active:scale-95"
        >
          <span className="block text-lg font-bold text-white">
            🔥 我要投热点
          </span>
          <span className="mt-0.5 block text-sm text-orange-100">
            刷到好特效/视频,丢进来
          </span>
        </Link>

        <Link
          href="/admin"
          className="block rounded-2xl border border-stone-200 bg-white px-6 py-5 text-center transition active:scale-95"
        >
          <span className="block text-lg font-bold text-stone-700">
            🛠 管理后台
          </span>
          <span className="mt-0.5 block text-sm text-stone-400">
            负责人专用
          </span>
        </Link>
      </div>

      <p className="mt-10 text-center text-xs text-stone-400">
        提示:浏览器菜单选「添加到主屏幕」,
        <br />
        以后点图标就能打开,像个小程序一样~
      </p>
    </main>
  );
}
