import React from 'react';
import { Alert, Box, Tooltip } from '@mui/material';
import PrivacyMenu from './PrivacyMenu';
import { COLOR, FONT } from '../theme/tokens';

// 글자 크기가 작아서 글자 크기 그대로면 누를 자리가 20×14px밖에 안 됐다(측정값).
// 손가락으로 누르는 자리는 44px는 돼야 해서 padding으로 넓히고, 같은 크기의
// 음수 margin으로 되돌려 보이는 위치·헤더 높이는 그대로 두었다.
// 글자는 하나도 안 커지고 누를 자리만 40×44px가 된다.
const HIT_X = 10;
const HIT_Y = 15;

const linkButtonSx = {
  border: 'none',
  background: 'none',
  padding: `${HIT_Y}px ${HIT_X}px`,
  margin: `-${HIT_Y}px -${HIT_X}px`,
  cursor: 'pointer',
  fontFamily: FONT.sans,
  fontSize: '0.72rem',
  lineHeight: 1.2,
  color: COLOR.text.faint,
  WebkitTapHighlightColor: 'transparent',
  '&:hover': { opacity: 0.75 },
};

// 안내와 톤이 같으면 눈에 안 띄어서, 앱 전반의 액션 색(#a9603a — 되새기기
// 버튼·"모두 보기" 등과 동일)과 굵기로 "이건 액션이다"를 분명히 함.
const actionButtonSx = { ...linkButtonSx, color: COLOR.accent.main, fontWeight: 600 };

const AppHeaderSection = ({
  isNonKoreanUser,
  onRestartOnboarding,
  showEditPhrase,
  onEditPhrase,
  isEditing,
  onCancelEdit,
  nuvBalance,
  onOpenNuvLedger,
}) => {
  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
        {isEditing ? (
          // 편집 중엔 왼쪽 자리를 "안내" 대신 "취소"가 차지한다 — 온보딩을 다시 볼
          // 상황이 아니니, 지금 하는 일(편집)을 그만두는 액션이 그 자리를 대신함.
          <Box component="button" type="button" onClick={onCancelEdit} sx={actionButtonSx}>
            취소
          </Box>
        ) : (
          <Tooltip title="온보딩 다시 보기 (Ctrl+Shift+H)">
            <Box component="button" type="button" onClick={onRestartOnboarding} sx={linkButtonSx}>
              안내
            </Box>
          </Tooltip>
        )}

        {/* 오른쪽은 "내 문장에 할 수 있는 일" 묶음. 둘 다 같은 액션 색이라 한
            덩어리로 읽히고, 왼쪽의 옅은 안내와 2단 위계가 그대로 유지된다. */}
        {/* 간격 24px — 누를 자리를 좌우로 10px씩 넓혔더니 예전 간격(14px)에선
            두 버튼의 영역이 서로 겹쳤다. 겹치면 어느 쪽이 눌렸는지 모호해진다.
            같은 색 글자 둘이 붙어 보이던 것도 이 간격에서 나아진다. */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          {!isEditing && <PrivacyMenu buttonSx={linkButtonSx} />}
          {nuvBalance !== null && (
            // 누르면 누브 장부가 열린다. 색은 안내와 같은 옅은 톤으로 둔다 —
            // 오른쪽의 "문장 바꾸기"처럼 해야 할 일이 아니라, 궁금할 때 열어 보는 기록이라서.
            <Box component="button" type="button" onClick={onOpenNuvLedger}
              aria-label={`누브 ${nuvBalance}, 누브 장부 열기`}
              sx={{ ...linkButtonSx, color: COLOR.text.muted, whiteSpace: 'nowrap' }}>
              누브 {nuvBalance}
            </Box>
          )}
          {showEditPhrase && (
            <Box component="button" type="button" onClick={onEditPhrase} sx={actionButtonSx}>
              문장 바꾸기
            </Box>
          )}
        </Box>
      </Box>

      {isNonKoreanUser && (
        <Alert
          severity="warning"
          sx={{
            mb: 2,
            backgroundColor: COLOR.surface.alert,
            color: COLOR.accent.main,
            '& .MuiAlert-icon': { color: COLOR.accent.line },
          }}
        >
          이 서비스는 한국어로 제공됩니다.
        </Alert>
      )}
    </>
  );
};

export default AppHeaderSection;
