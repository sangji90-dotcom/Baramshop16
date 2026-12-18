# 바람상점

## 소개

바람상점은 쇼핑몰을 배우기 위한 교육용 쇼핑몰입니다. 상품 목록을 보고, 상품을 검색하고, 장바구니에 담을 수 있습니다. 실제 결제는 없으며 개인정보도 저장하지 않습니다.

## 파일 역할

| 파일 | 역할 |
| --- | --- |
| `.env.example` | 환경 변수 예시입니다. 결제 API 키 항목은 비어 있습니다. |
| `.github/copilot-instructions.md` | Copilot이 이 프로젝트에서 따를 작업 규칙입니다. |
| `.github/workflows/ci.yml` | 코드를 올리거나 Pull Request를 만들 때 테스트를 실행합니다. |
| `.github/workflows/pages.yml` | 테스트를 통과하면 GitHub Pages에 배포합니다. |
| `.gitignore` | Git에 올리지 않을 파일과 폴더를 정합니다. |
| `README.md` | 프로젝트 소개와 실행 방법을 안내합니다. |
| `app.js` | 상품과 장바구니 등 화면 동작을 연결합니다. |
| `cart.js` | 장바구니와 가격 계산 기능을 제공합니다. |
| `docs/비밀값_점검표.md` | 저장소의 비밀값 점검 내용을 기록합니다. |
| `images/banner.svg` | 화면 상단 배너 이미지입니다. |
| `images/desk_scene.png` | 화면에 사용하는 이미지 파일입니다. |
| `images/logo.svg` | 상점 로고 이미지입니다. |
| `images/mug.png` | 머그컵 이미지입니다. |
| `images/mug_photo.png` | 머그컵 상품 사진입니다. |
| `images/notebook.webp` | 노트 상품 이미지입니다. |
| `images/pouch_photo.png` | 파우치 상품 사진입니다. |
| `images/tote.webp` | 에코백 상품 이미지입니다. |
| `index.html` | 쇼핑몰 페이지의 HTML 구조입니다. |
| `package-lock.json` | 설치할 패키지의 정확한 버전을 기록합니다. |
| `package.json` | 프로젝트 정보와 실행·테스트 명령을 담고 있습니다. |
| `products.json` | 상품 이름과 가격 정보를 담고 있습니다. |
| `screenshots/storefront-desktop.png` | 데스크톱 화면 미리보기 이미지입니다. |
| `screenshots/storefront-mobile.png` | 모바일 화면 미리보기 이미지입니다. |
| `search.js` | 상품 검색 기능을 제공합니다. |
| `staticwebapp.config.json` | Azure Static Web Apps에서 사용할 경로와 JSON 설정입니다. |
| `storage.js` | 브라우저 저장 공간에 장바구니를 저장하고 불러옵니다. |
| `style.css` | 쇼핑몰 화면의 모양을 정합니다. |
| `tests/cart.test.js` | 장바구니 기능을 확인하는 테스트입니다. |
| `tests/cart.test.mjs` | 장바구니 기능을 확인하는 테스트입니다. |
| `tests/search.test.js` | 상품 검색 기능을 확인하는 테스트입니다. |
| `tests/search.test.mjs` | 상품 검색 기능을 확인하는 테스트입니다. |
| `tests/storage.test.js` | 장바구니 저장 기능을 확인하는 테스트입니다. |
| `tests/storage.test.mjs` | 장바구니 저장 기능을 확인하는 테스트입니다. |

## 준비

- Windows
- Visual Studio Code (VS Code)
- Node.js 22 이상
- Git

## 실행

VS Code에서 Copilot에게 다음과 같이 요청할 수 있습니다.

> 이 쇼핑몰을 내 컴퓨터에서 볼 수 있게 띄워 줘

또는 VS Code 터미널에서 다음 명령을 실행하고, 터미널에 표시된 로컬 서버 주소를 브라우저에서 여세요.

```powershell
npm start
```

PowerShell에서 `npm` 명령이 막히면 `npm.cmd start`를 실행하세요. `index.html`을 더블클릭해서 열지 마세요.

## 테스트

VS Code 터미널에서 실행하세요.

```powershell
npm test
```

PowerShell에서 `npm` 명령이 막히면 다음 명령을 사용하세요.

```powershell
npm.cmd test
```

현재 테스트는 총 33개이며, 모두 통과합니다.

## 배포

Azure Static Web Apps 배포 설정을 확인하려 했지만, `.github/workflows` 안에 Azure 배포 파일이 없습니다. 현재 확인되는 `pages.yml`은 GitHub Pages용이라 Azure의 앱 위치, 출력 위치, `skip_app_build` 값은 이 저장소에서 확인할 수 없습니다.

배포 주소: 【여기에 내 배포 주소】

## 장애 사례

[docs/장애보고서_v2.md](docs/장애보고서_v2.md) (15장에서 작성)

## 한계

이 쇼핑몰에는 실제 결제, 회원 기능, 주문 접수가 없습니다. 화면에 표시되는 합계는 보여 주기 위한 값입니다. 실제 서비스에서는 서버에서 가격과 합계를 다시 계산해야 합니다.
