/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const SAMPLE_TEXT = `Hang Sơn Đoòng (Quảng Bình) được coi là một trong những tác phẩm tuyệt vời nhất của tạo hoá.

Sơn Đoòng được xác định có niên đại tới 5 triệu năm tuổi. Hang Sơn Đoòng được hình thành từ một vết đứt gãy của dãy Trường Sơn, bị dòng nước sông Rào Thương bào mòn liên tục trong một khoảng thời gian dài (từ 2 đến 5 triệu năm). Quá trình đó đã tạo nên một “lỗ hổng khổng lồ” ngay dưới mặt đất.

Sơn Đoòng là hang động tự nhiên lớn nhất thế giới.

Theo ước tính, hang động này có chiều dài lên tới 9 ki-lô-mét, thể tích 38,5 triệu mét khối. Nó có thể chứa tới 68 máy bay cỡ lớn Bô-inh 777 hoặc cả một khu phố sầm uất với những toà nhà cao 40 tầng.

Sơn Đoòng sở hữu hệ sinh thái đặc biệt.

Trong hang Sơn Đoòng, có một khu rừng nguyên sinh tuyệt đẹp với thảm thực vật phong phú, khác lạ. Cây cối ở đây khá mỏng manh, dù là cây thân gỗ, Sơn Đoòng còn là nơi trú ngụ của nhiều loài động vật, in đó có một số loài cá, nhện, cuốn chiếu, bọ cạp,... với đặc điểm chung là không có mắt và cơ thể trong suốt.

Vẫn còn những điều bí ẩn về hang động lớn nhất hành tinh này chưa được giải mã. Liệu những điều trên có đủ khiến bạn muốn đặt chân tới nơi này một lần trong đời?`;

export interface AnalysisResult {
  overallScore: number;
  scores: {
    pronunciation: number;
    accuracy: number;
    speed: number;
    expression: number;
    clarity: number;
    pausing: number;
  };
  feedback: string;
  wordAnalyses: {
    original: string;
    readAs: string;
    errorType: 'none' | 'mispronounced' | 'missing' | 'added' | 'tone-wrong';
    suggestion: string;
  }[];
  emotions: string;
}
