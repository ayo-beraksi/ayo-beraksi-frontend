import React from "react";
import { Text } from "react-native";

type onBoardingContentType = {
  title: React.ReactElement;
  description: string;
};

export const onBoardingContent: onBoardingContentType[] = [
  {
    title: (
      <Text className="text-[28px] text-[#606060] mb-2 font-bold text-center">
        Selamat Datang di <Text className="text-[#00BF63]">Mogi</Text>
      </Text>
    ),
    description:
      "Aplikasi ini membantu Anda untuk memantau kondisi suhu dan kelembapan tempat jamur Anda tumbuh, langsung dari ponsel.",
  },
  {
    title: (
      <Text className="text-[28px] text-[#606060] mb-2 font-bold text-center">
        Dapatkan Peringatan{" "}
        <Text className="text-[#00BF63]">Secara Otomatis</Text>
      </Text>
    ),
    description:
      "Jika terjadi perubahan penting, seperti suhu yang terlalu panas atau lingkungan yang terlalu kering, Mogi akan langsung memberitahu Anda.",
  },
  {
    title: (
      <Text className="text-[28px] text-[#606060] mb-2 font-bold text-center">
        Jaga Pertumbuhan Jamur{" "}
        <Text className="text-[#00BF63]">Tetap Optimal</Text>
      </Text>
    ),
    description:
      "Dengan pemantauan yang tepat, Anda dapat menjaga kondisi terbaik untuk jamur Anda setiap saat. Mari kita mulai.",
  },
];
