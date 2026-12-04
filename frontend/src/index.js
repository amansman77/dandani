import React from 'react';
import ReactDOM from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App';
import { initAnalytics } from './analytics/analytics';
import { COLOR, FONT } from './theme/tokens';

// 팔레트엔 원래 Story Feed 시절 색(파랑 #3f7198 / 빨강 #df4846 / 초록 …)이
// 그대로 남아 있었는데, 이 값들을 참조하는 파일은 전부 피벗 전에 화면에서
// 빠진 컴포넌트들뿐이었다. 지금 실제로 보이는 화면은 팔레트를 전혀 안 거치고
// hex를 직접 박아 쓰고 있었다 — 그래서 팔레트를 진짜 쓰는 색으로 맞췄다.
// 이러면 색을 명시 안 한 MUI 기본 동작(예: CircularProgress의 primary)도
// 앱 톤을 따라온다. secondary/success/warning/info와 customColors는 죽은
// 컴포넌트만 쓰던 값이라 뺐다 — MUI 기본값이 대신 들어간다.
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: COLOR.accent.main,
      light: COLOR.accent.eyebrow,
      dark: COLOR.accent.strong,
      contrastText: '#ffffff',
    },
    background: {
      default: COLOR.surface.ring,
      paper: COLOR.surface.sheet,
    },
    text: {
      primary: COLOR.text.primary,
      secondary: COLOR.text.body,
    },
    divider: COLOR.line.main,
    error: { main: COLOR.error },
  },
  typography: {
    fontFamily: FONT.sans,
  },
});

initAnalytics();

const app = (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <App />
  </ThemeProvider>
);
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    {app}
  </React.StrictMode>
);
