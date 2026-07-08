import logo from '/logo.jpg';

interface Props {
  onEnter: () => void;
}

export default function WelcomePage({ onEnter }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm text-center">
        <img
          src={logo}
          alt="步步有伴"
          className="w-28 h-28 object-contain mx-auto rounded-3xl shadow-lg"
        />
        <h1 className="text-3xl font-extrabold text-gray-800 mt-6">步步有伴</h1>
        <p className="text-orange-500 font-medium mt-2">让每一步都有人陪伴</p>

        <p className="text-gray-600 text-base leading-relaxed mt-6">
          志愿者与视障跑者的 <span className="font-semibold text-gray-800">1v1 陪跑平台</span>。
          志愿者发布陪跑场次，视障跑者找到领跑伙伴，一起安全奔跑。
        </p>

        <div className="mt-10">
          <button
            onClick={onEnter}
            className="w-full bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white text-lg font-bold py-4 rounded-2xl shadow-md transition-colors"
          >
            登录
          </button>
        </div>

        <p className="text-gray-400 text-xs mt-8">
          账号由管理员统一分配，如需账号请联系管理员
        </p>
      </div>
    </div>
  );
}
