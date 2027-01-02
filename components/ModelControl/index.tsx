"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Montserrat } from "next/font/google";
import { jwtDecode } from "jwt-decode";
import {
  IconChevronLeft,
  IconChevronRight,
  IconLogout,
  IconMaximize,
  IconMenu2,
  IconMinimize,
  IconPlayerPlayFilled,
  IconPower,
  IconSunHigh,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import { getListProject } from "../../api/apigetlistProject";
import { getListProjectControl } from "../../api/apigetlistProjectControl";
import { createON } from "../../api/apiON";
import { createOFF } from "../../api/apiOFF";
import { NotificationExtension } from "../../extension/NotificationExtension";
import { FOLDERS } from "../ListImage/folders";
import FilterMenu from "../Control/Menu/FilterMenu";
import { AREA_COUNT, MAP_SPOTS, PERSPECTIVE_IMAGE, type Hotspot } from "./data/hotspots";
import AccountPanel from "./AccountPanel";
import AmenityList from "./AmenityList";
import Film from "./Film";
import Gallery from "./Gallery";
import Guide from "./Guide";
import LightEffects from "./LightEffects";
import LightModes from "./LightModes";
import LoginModal from "./LoginModal";
import LogoutModal from "./LogoutModal";
import Mappings from "./Mappings";
import PasswordModal from "./PasswordModal";
import ProjectList from "./ProjectList";
import RotateNotice from "./RotateNotice";
import SentNotice, { useSentNotice } from "./SentNotice";
import SideList from "./SideList";
import Speaker from "./Speaker";
import { normalize, type Project } from "./data/projectData";
import { errorMessage } from "./data/errorMessage";
import { useAccount } from "./data/useAccount";
import { useAmenities } from "./data/useAmenities";
import { LIGHT_EFFECTS, LIGHT_MODES, sendFilmEffect } from "./data/lightCommands";
import { useLandscapeDesktop } from "./data/useLandscapeDesktop";
import { useLightCommands } from "./data/useLightCommands";
import { useMappings } from "./data/useMappings";
import { useProjectTree } from "./data/useProjectTree";
import { useZoomReset } from "./data/useZoomReset";
import styles from "./ModelControl.module.css";

// Chứa bản vẽ mặt bằng khá nặng nên chỉ tải khi mở tới
const FeaturedProjects = dynamic(() => import("./FeaturedProjects"), { ssr: false });
const Amenities = dynamic(() => import("./Amenities"), { ssr: false });
const MapOverlay = dynamic(() => import("./MapOverlay"), { ssr: false });

/** Đổi thành true để hiện lại bản vẽ phân khu (Data.ts) trên ảnh nền */
const SHOW_MAP_OVERLAY = false;

const display = Montserrat({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600"],
});

const PROJECT_NAME = "MHV CIPUTRA";

const HOME_PATH = "/model-control";
const PROJECTS_VIEW = "du-an-tieu-bieu";
const AMENITIES_VIEW = "tien-ich";
const EFFECTS_VIEW = "hieu-ung-anh-sang";
const MAPPING_VIEW = "mapping";
const GALLERY_VIEW = "thu-vien-anh";
const GUIDE_VIEW = "huong-dan-su-dung";
const MODES_VIEW = "che-do-chieu-sang";
/** Màn hình tài khoản mở đè lên màn hình đang xem, không có đường dẫn riêng */
const ACCOUNT_VIEW = "tai-khoan";

type Panel = "filter";

interface MenuItem {
  label: string;
  panel?: Panel;
  /** Màn hình con hiển thị ngay trong trang này (?view=...) */
  view?: string;
  /** Màn hình vẫn xem được khi chưa kết nối mô hình */
  offline?: boolean;
  /** Mở phim dự án thay vì chuyển màn hình */
  film?: boolean;
  /** Bật, tắt toàn bộ đèn mô hình */
  power?: "on" | "off";
  /** Chỉ đăng nhập, xong thì ở nguyên màn hình đang xem */
  loginOnly?: boolean;
  /** Công trình (layer2) mở từ nhãn trên ảnh */
  layer2?: string;
  /** Có gửi lệnh tới mô hình nên ẩn với tài khoản chỉ để sửa */
  control?: boolean;
}

const MENU: MenuItem[] = [
  { label: "Giới thiệu dự án" },
  { label: "Dự án tiêu biểu", view: PROJECTS_VIEW },
  { label: "Tiện ích tiêu biểu", view: AMENITIES_VIEW, control: true },
  { label: "Hiệu ứng ánh sáng", view: EFFECTS_VIEW, control: true },
  { label: "Project Mapping", view: MAPPING_VIEW, control: true },
  { label: "Thư viện ảnh", view: GALLERY_VIEW },
  { label: "Hướng dẫn sử dụng", view: GUIDE_VIEW, offline: true },
  { label: "Bộ lọc sản phẩm", panel: "filter", control: true },
  { label: "Chế độ chiếu sáng", view: MODES_VIEW, control: true },
];
const EDITOR_MENU = MENU.filter((item) => !item.control);

const FILM_ITEM: MenuItem = { label: "Xem phim dự án", film: true };
const LOGIN_ITEM: MenuItem = { label: "Quản trị", loginOnly: true };
const ON_ITEM: MenuItem = { label: "Bật đèn mô hình", power: "on", control: true };
const OFF_ITEM: MenuItem = { label: "Tắt đèn mô hình", power: "off", control: true };

const STATS = [
  { value: "1:1000", label: "Tỷ lệ mô hình" },
  { value: String(AREA_COUNT).padStart(2, "0"), label: "Công trình tiêu biểu" },
  { value: "05", label: "Hiệu ứng ánh sáng" },
];

const SESSION_EXPIRED = "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
const ACCOUNT_MISSING = "Tài khoản này không còn trên máy chủ. Vui lòng đăng nhập lại.";

const getValidToken = (): string | null => {
  const token = localStorage.getItem("access_token");
  if (!token) return null;
  try {
    const { exp } = jwtDecode<{ exp?: number }>(token);
    return exp && exp * 1000 < Date.now() ? null : token;
  } catch {
    return null;
  }
};

/** Mã dự án của mô hình. Tài khoản chỉ để sửa lấy từ danh sách dự án như trang quản
    trị; tài khoản điều khiển lấy từ danh sách dự án được điều khiển */
const fetchProjectId = async (token: string, editor: boolean): Promise<string | null> => {
  try {
    const { data } = await (editor ? getListProject : getListProjectControl)({
      token,
      skip: 0,
      limit: 100,
    });
    const project = data.find(
      (item: { id: string; name: string }) => item.name === PROJECT_NAME
    );
    if (project) return project.id;
    NotificationExtension.Fails(`Tài khoản này không có dữ liệu dự án ${PROJECT_NAME}.`);
  } catch (error) {
    console.error("Lỗi khi tải dự án:", error);
    NotificationExtension.Fails(errorMessage(error, "Không tải được dự án."));
  }
  return null;
};

export default function ModelControl() {
  useLandscapeDesktop();
  useZoomReset();
  const router = useRouter();
  const view = useSearchParams().get("view");
  /** canEdit: tài khoản chỉ để sửa, không điều khiển mô hình */
  const {
    name: accountName,
    email: accountEmail,
    role: accountRole,
    canEdit,
    load: loadAccount,
  } = useAccount();
  const [accountOpen, setAccountOpen] = useState(false);
  const showAccount = accountOpen && accountName !== null;
  const [changingPassword, setChangingPassword] = useState(false);
  const menu = canEdit ? EDITOR_MENU : MENU;
  /** Màn hình con đang mở; không có thì là trang giới thiệu */
  const viewItem = menu.find((item) => item.view && item.view === view);
  const showProjects = viewItem?.view === PROJECTS_VIEW;
  const showAmenities = viewItem?.view === AMENITIES_VIEW;
  const showEffects = viewItem?.view === EFFECTS_VIEW;
  const showMappings = viewItem?.view === MAPPING_VIEW;
  const showGallery = viewItem?.view === GALLERY_VIEW;
  const showGuide = viewItem?.view === GUIDE_VIEW;
  const showModes = viewItem?.view === MODES_VIEW;
  const [projectId, setProjectId] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(true);
  const [projects, setProjects] = useState<Project[] | null>(null);
  const { notice, notify, notifyOpened } = useSentNotice();
  const tree = useProjectTree(
    projectId,
    // Không gửi lệnh đèn thì chỉ báo là đã mở
    canEdit ? (name) => notifyOpened(name) : notify,
    canEdit
  );
  const { reset: resetTree } = tree;
  const amenities = useAmenities(projectId, showAmenities, notify);
  const effects = useLightCommands(LIGHT_EFFECTS, {
    projectId,
    enabled: showEffects,
    onSent: notify,
  });
  const modes = useLightCommands(LIGHT_MODES, {
    projectId,
    enabled: showModes,
    toggle: true,
    onSent: notify,
  });
  const commandRunning = Boolean(effects.active || modes.active);
  const modeId = modes.active?.id;
  const mappings = useMappings(projectId, showMappings);
  /** Thư mục ảnh đang mở trong thư viện */
  const [folder, setFolder] = useState<string | null>(null);
  /** Đang mở tài liệu trong phần hướng dẫn */
  const [reading, setReading] = useState(false);
  /** Phim dự án đang mở; "lit" là đèn đã chạy theo phim */
  const [film, setFilm] = useState<"open" | "lit" | null>(null);
  /** Đổi mỗi lần mở, đóng phim để bỏ qua kết quả của lần mở trước */
  const filmRun = useRef(0);
  const filmButton = useRef<HTMLButtonElement>(null);
  /** Lần tải mã dự án lúc mở trang, để phim đợi được nếu chưa tải xong */
  const connection = useRef<Promise<string | null> | null>(null);
  /** Như canEdit nhưng đọc được ngay trong các lệnh đang đợi kết nối */
  const editorRef = useRef(false);
  const connect = useCallback(
    async (token: string) => {
      const editor = await loadAccount();
      editorRef.current = editor === true;
      // Tài khoản không còn: phiên đã xoá, không gọi tiếp để khỏi gửi lệnh nào
      if (editor === null) return null;
      return fetchProjectId(token, editorRef.current);
    },
    [loadAccount]
  );
  const closeFilm = useCallback(() => {
    filmRun.current += 1;
    setFilm(null);
  }, []);
  const [panel, setPanel] = useState<Panel | null>(null);
  /** Mục menu đang chờ đăng nhập; khác null thì hiện modal đăng nhập */
  const [pendingItem, setPendingItem] = useState<MenuItem | null>(null);
  /** Công trình vừa bấm trên ảnh, đang đợi kết nối xong để mở */
  const [queuedSpot, setQueuedSpot] = useState<string | null>(null);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [power, setPower] = useState<"on" | "off" | null>(null);
  // Chỉ là hiển thị, không gọi API: đăng nhập rồi thì ON sáng sẵn cho tới khi tắt
  // toàn bộ đèn (nút OFF hoặc chế độ "Sáng", cùng một lệnh)
  const lightsOff = power === "off";
  const lightsOn = !lightsOff && (power === "on" || accountName !== null);
  const [sending, setSending] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  /** Điện thoại: menu là ngăn kéo mở bằng nút "Menu" */
  const [menuOpen, setMenuOpen] = useState(false);
  const screenRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    // API dự án bắt buộc có token. Không có token thì vẫn hiển thị màn hình,
    // nhưng không gọi API để tránh bị chuyển về trang đăng nhập (lỗi 401).
    const token = getValidToken();
    if (!token) {
      // Còn token cũ nhưng đã hết hạn: xoá đi và mời đăng nhập lại
      if (localStorage.getItem("access_token")) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        NotificationExtension.Fails(SESSION_EXPIRED);
        setPendingItem((current) => current ?? LOGIN_ITEM);
      }
      setConnecting(false);
      return;
    }

    connection.current = connect(token);
    connection.current.then((id) => {
      // Phiên cũ vừa bị xoá thì mời đăng nhập lại
      if (!getValidToken()) {
        NotificationExtension.Fails(ACCOUNT_MISSING);
        setPendingItem((current) => current ?? LOGIN_ITEM);
      }
      setProjectId(id);
      setConnecting(false);
    });
  }, [connect]);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Hiệu ứng, chế độ chiếu sáng thay cho lệnh bật/tắt toàn bộ đèn trước đó
  useEffect(() => {
    if (commandRunning) setPower(modeId === "morning" ? "off" : null);
  }, [commandRunning, modeId]);

  // Mở thẳng bằng đường dẫn khi chưa đăng nhập thì hỏi đăng nhập trước
  useEffect(() => {
    if (!showProjects) resetTree();
    if (!showGallery) setFolder(null);
    if (!showGuide) setReading(false);
    if (viewItem && !getValidToken()) setPendingItem(viewItem);
  }, [showProjects, showGallery, showGuide, viewItem, resetTree]);

  // Sang màn hình khác (kể cả nút Back của trình duyệt) thì đóng màn hình tài khoản
  useEffect(() => {
    setAccountOpen(false);
  }, [view]);

  // Điện thoại: chọn xong thì đóng ngăn menu để thấy nội dung vừa mở
  useEffect(() => {
    setMenuOpen(false);
  }, [view, folder, tree.project, tree.item, tree.unit, amenities.group, amenities.item]);

  // Điện thoại cuộn cả trang nên sang màn hình khác phải về đầu trang
  useEffect(() => {
    screenRef.current?.scrollTo(0, 0);
  }, [view, folder, reading]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const requireProject = (id = projectId): string | null => {
    if (!id) {
      NotificationExtension.Fails("Chưa kết nối với mô hình nên chưa dùng được chức năng này.");
    }
    return id;
  };

  // Như trang phim cũ: chưa kết nối mô hình thì vẫn xem được, chỉ không gửi lệnh đèn
  const openFilm = async (currentId: string | null) => {
    if (film) return;
    const run = ++filmRun.current;
    setFilm("open");
    const id = currentId ?? (await connection.current);
    // Đã đóng phim trong lúc đợi mã dự án thì không gửi lệnh nữa
    if (!id || run !== filmRun.current || editorRef.current) return;
    try {
      await sendFilmEffect(id);
      notify("Phim dự án");
      setPower(null);
      effects.clear();
      modes.clear();
      if (run === filmRun.current) setFilm("lit");
    } catch (error) {
      console.error("Không gửi được hiệu ứng đèn theo phim:", error);
    }
  };

  const runMenu = (item: MenuItem, currentId = projectId) => {
    if (item.loginOnly) return;
    if (item.layer2) {
      // Đợi trang nhận mã dự án và quyền của tài khoản vừa đăng nhập rồi mới mở
      if (requireProject(currentId)) setQueuedSpot(item.layer2);
      return;
    }
    if (item.control && editorRef.current) {
      NotificationExtension.Fails("Tài khoản này chỉ để sửa thông tin, không điều khiển mô hình.");
      return;
    }
    if (item.film) {
      openFilm(currentId);
    } else if (item.power) {
      handlePower(item.power, currentId);
    } else if (item.panel) {
      if (panel !== item.panel && !requireProject(currentId)) return;
      setPanel(panel === item.panel ? null : item.panel);
      if (panel !== item.panel) notifyOpened(item.label);
    } else if (item.view) {
      if (!item.offline && !requireProject(currentId)) return;
      setPanel(null);
      resetTree();
      amenities.close();
      setFolder(null);
      setReading(false);
      if (viewItem !== item) router.push(`${HOME_PATH}?view=${item.view}`);
      notifyOpened(item.label);
    } else {
      setPanel(null);
      if (viewItem) router.push(HOME_PATH);
      notifyOpened(item.label);
    }
  };

  const handleMenu = (item: MenuItem) => {
    setMenuOpen(false);
    // "Giới thiệu dự án" chính là trang này nên không cần đăng nhập
    const needsLogin = Boolean(item.panel || item.view || item.film || item.power);
    if (needsLogin && !getValidToken()) {
      setPendingItem(item);
      return;
    }
    runMenu(item);
  };

  // Đăng nhập xong thì mở luôn mục menu vừa chọn
  const handleLoginSuccess = async (token: string) => {
    const id = await connect(token);
    // Hộp đăng nhập hiện lỗi này và vẫn mở để nhập tài khoản khác
    if (!getValidToken()) throw new Error(ACCOUNT_MISSING);
    setProjectId(id);
    setPendingItem(null);
    NotificationExtension.Success("Đăng nhập thành công!", 3000);
    if (pendingItem) runMenu(pendingItem, id);
  };

  const handleLoginClose = () => {
    setPendingItem(null);
    if (viewItem) router.replace(HOME_PATH);
  };

  // Nút phim tự đóng, mở phim nên không tính ở đây
  const handleBodyClick = (event: React.MouseEvent) => {
    if (!filmButton.current?.contains(event.target as Node)) closeFilm();
  };

  const closeAccount = () => {
    setAccountOpen(false);
    setMenuOpen(false);
  };

  const toggleAccount = () => {
    if (showAccount) {
      closeAccount();
      return;
    }
    closeFilm();
    setPanel(null);
    setCollapsed(false);
    setAccountOpen(true);
    setMenuOpen(true); // điện thoại: thông tin nằm trong ngăn kéo
  };

  // Về màn hình giới thiệu, đóng hết những gì đang mở đè lên; không đăng xuất
  const handleExit = () => {
    closeAccount();
    closeFilm();
    setPanel(null);
    amenities.close();
  };

  // Đang xem một nhóm tiện ích, thư mục ảnh hoặc tài liệu thì về màn hình tổng quan trước
  const handleBack = (event: React.MouseEvent) => {
    if (!amenities.group && !folder && !reading) return;
    event.preventDefault();
    setReading(false);
    setFolder(null);
    amenities.close();
  };

  /** Mở công trình ngay trong phần "Dự án tiêu biểu" */
  const openSpot = (layer2: string) => {
    if (!requireProject()) return;
    const key = normalize(layer2);
    const label = MAP_SPOTS.find((spot) => spot.layer2 === layer2)?.label ?? layer2;
    setPanel(null);
    router.push(`${HOME_PATH}?view=${PROJECTS_VIEW}`);
    tree.openProject(
      projects?.find((project) => project.key === key) ?? { key, layer2, label, items: [] }
    );
  };

  const openSpotRef = useRef(openSpot);
  openSpotRef.current = openSpot;

  useEffect(() => {
    if (!queuedSpot || connecting) return;
    setQueuedSpot(null);
    // Phiên bị xoá trong lúc đợi thì đăng nhập xong mới mở công trình đã bấm
    if (getValidToken()) openSpotRef.current(queuedSpot);
    else setPendingItem({ label: queuedSpot, layer2: queuedSpot });
  }, [queuedSpot, connecting]);

  const handleHotspot = ({ layer2, label }: Hotspot) => {
    if (getValidToken()) setQueuedSpot(layer2);
    else setPendingItem({ label, layer2 });
  };

  const handleSelectProject = (project: Project) => {
    if (requireProject()) tree.openProject(project);
  };

  const handlePower = async (next: "on" | "off", currentId: string | null) => {
    setSending(true);
    try {
      // Trang vừa mở, chưa tải xong mã dự án thì đợi
      const id = requireProject(currentId ?? (await connection.current));
      if (!id || editorRef.current) return;
      await (next === "on" ? createON : createOFF)({ project_id: id });
      setPower(next);
      notify(next === "on" ? "Bật toàn bộ đèn" : "Tắt toàn bộ đèn");
      // Ngược lại, bật/tắt toàn bộ đèn thay cho hiệu ứng, chế độ đang chạy
      effects.clear();
      modes.clear();
      setFilm((current) => current && "open");
    } catch (error) {
      NotificationExtension.Fails(errorMessage(error, "Không gửi được lệnh đèn tới mô hình."));
    } finally {
      setSending(false);
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      NotificationExtension.Fails("Trình duyệt không hỗ trợ toàn màn hình.");
    }
  };

  return (
    <div
      ref={screenRef}
      className={styles.screen}
      data-collapsed={collapsed || undefined}
      data-view={showAccount ? ACCOUNT_VIEW : viewItem?.view}
      data-menu={menuOpen || undefined}
    >
      <section className={styles.stage} data-view={showAccount ? ACCOUNT_VIEW : viewItem?.view}>
        {showAccount ? (
          <>
            <div className={styles.map}>
              <Image
                src={PERSPECTIVE_IMAGE}
                alt="Phối cảnh tổng thể Ciputra Hanoi"
                fill
                sizes="100vw"
              />
            </div>
            <header className={`${styles.viewHeader} ${styles.overMap}`}>
              <button type="button" className={styles.back} onClick={closeAccount}>
                <IconChevronLeft size={16} />
                Quay lại
              </button>
              <h1>Tài khoản</h1>
            </header>
          </>
        ) : viewItem ? (
          <>
            {!tree.item && !(showAmenities && amenities.detail) && (
              <header className={styles.viewHeader}>
                <Link href={HOME_PATH} className={styles.back} onClick={handleBack}>
                  <IconChevronLeft size={16} />
                  Quay lại
                </Link>
                <span>{String(menu.indexOf(viewItem) + 1).padStart(2, "0")}</span>
                <h1>{viewItem.label}</h1>
              </header>
            )}
            {showProjects ? (
              <FeaturedProjects
                projectId={projectId}
                connecting={connecting}
                projects={projects}
                onLoaded={setProjects}
                tree={tree}
                onSelect={handleSelectProject}
                canEdit={canEdit}
              />
            ) : showEffects ? (
              <LightEffects effects={effects} />
            ) : showMappings ? (
              <Mappings projectId={projectId} connecting={connecting} mappings={mappings} />
            ) : showGallery ? (
              <Gallery folder={folder} onOpen={setFolder} />
            ) : showGuide ? (
              <Guide reading={reading} onRead={() => setReading(true)} />
            ) : showModes ? (
              <LightModes modes={modes} />
            ) : (
              <Amenities projectId={projectId} connecting={connecting} amenities={amenities} />
            )}
          </>
        ) : (
          <>
            <div className={styles.map}>
              <Image
                src={PERSPECTIVE_IMAGE}
                alt="Phối cảnh tổng thể Ciputra Hanoi"
                fill
                priority
                sizes="100vw"
              />
              {SHOW_MAP_OVERLAY && <MapOverlay />}
            </div>
            <div className={`${styles.map} ${styles.spots}`}>
              {MAP_SPOTS.map((spot) => (
                <button
                  key={`${spot.layer2}-${spot.x}`}
                  type="button"
                  className={styles.hotspot}
                  data-side={spot.side}
                  aria-label={spot.label}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  onClick={() => handleHotspot(spot)}
                >
                  <span className={styles.hotspotLabel}>{spot.label}</span>
                </button>
              ))}
            </div>

            <div className={styles.intro}>
              <div className={styles.heading}>
                <p className={styles.eyebrow}>Hà Nội · Việt Nam</p>
                <h1 className={`${styles.title} ${display.className}`}>
                  CIPUTRA
                  <span>HANOI</span>
                </h1>
                <p className={styles.description}>
                  Mô hình tái hiện tổng thể Khu đô thị mới Nam Thăng Long với bố cục
                  quy hoạch rõ ràng, hệ thống cây xanh tinh xảo và ánh sáng điều khiển
                  trực tiếp trên màn hình.
                </p>
              </div>
              <dl className={styles.stats}>
                {STATS.map((stat) => (
                  <div key={stat.label}>
                    <dd className={display.className}>{stat.value}</dd>
                    <dt>{stat.label}</dt>
                  </div>
                ))}
              </dl>
            </div>

            <div className={styles.maker}>
              <span>Đơn vị thực hiện mô hình</span>
              <Image src="/logo1.png" alt="Mô Hình Việt" width={500} height={500} />
            </div>
          </>
        )}

        <div className={styles.toolbar}>
          <button
            type="button"
            className={styles.tool}
            aria-label={fullscreen ? "Thu nhỏ" : "Toàn màn hình"}
            onClick={toggleFullscreen}
          >
            {fullscreen ? <IconMinimize size={16} /> : <IconMaximize size={16} />}
            <span className={styles.toolLabel}>{fullscreen ? "Thu nhỏ" : "Toàn màn hình"}</span>
          </button>
          {/* Đăng nhập rồi thì hiện tên, bấm vào mở màn hình tài khoản */}
          {accountName ? (
            <button
              type="button"
              className={`${styles.tool} ${styles.account}`}
              title={accountName}
              aria-label={`Tài khoản: ${accountName}`}
              aria-expanded={showAccount}
              onClick={toggleAccount}
            >
              <IconUser size={16} />
              <span>{accountName}</span>
            </button>
          ) : (
            <button
              type="button"
              className={styles.tool}
              onClick={() => setPendingItem(LOGIN_ITEM)}
            >
              <IconUser size={16} />
              Quản trị
            </button>
          )}
          <Link
            href={HOME_PATH}
            className={styles.tool}
            aria-label="Thoát"
            onClick={handleExit}
          >
            <IconLogout size={16} />
            <span className={styles.toolLabel}>Thoát</span>
          </Link>
          <button
            type="button"
            className={`${styles.tool} ${styles.menuButton}`}
            aria-expanded={menuOpen}
            aria-controls="model-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <IconX size={18} /> : <IconMenu2 size={18} />}
            Menu
          </button>
        </div>

        <Speaker notice={notice} silent={film !== null} />

        {film && <Film lit={film === "lit"} onClose={closeFilm} />}
      </section>

      {collapsed && (
        <button
          type="button"
          className={styles.expand}
          aria-label="Mở menu"
          onClick={() => setCollapsed(false)}
        >
          <IconChevronLeft size={20} />
        </button>
      )}

      {menuOpen && (
        <div className={styles.backdrop} aria-hidden="true" onClick={() => setMenuOpen(false)} />
      )}

      <aside className={styles.sidebar} hidden={collapsed}>
        <div className={styles.brand}>
          <Image src="/logo.png" alt="Mô Hình Việt" width={172} height={138} />
        </div>

        {/* Chọn mục khác ở menu thì đóng phim; bấm lại nút phim cũng là đóng */}
        <div id="model-menu" className={styles.body} onClickCapture={handleBodyClick}>
          {showAccount ? (
            <AccountPanel
              username={accountEmail || accountName}
              role={accountRole || "Chưa có thông tin"}
              onChangePassword={() => setChangingPassword(true)}
              onLogout={() => setConfirmLogout(true)}
            />
          ) : (
            <>
              <nav aria-label="Chức năng mô hình">
                <ol className={styles.menu}>
                  {menu.map((item, index) => {
                    const active = item.panel
                      ? panel === item.panel
                      : panel === null && item.view === viewItem?.view;
                    return (
                      <li key={item.label}>
                        <button
                          type="button"
                          className={styles.menuItem}
                          data-active={active || undefined}
                          aria-expanded={item.panel ? active : undefined}
                          onClick={() => handleMenu(item)}
                        >
                          <span>{String(index + 1).padStart(2, "0")}</span>
                          {item.label}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>

              {showProjects && projects?.length ? (
                <ProjectList
                  projects={projects}
                  tree={tree}
                  onSelect={handleSelectProject}
                />
              ) : showAmenities && amenities.groups?.length ? (
                <AmenityList amenities={amenities} />
              ) : showEffects ? (
                <SideList title="Hiệu ứng ánh sáng" items={effects.items} />
              ) : showModes ? (
                <SideList
                  title="Chế độ chiếu sáng"
                  items={modes.items.map((item) => ({ ...item, detail: item.description }))}
                />
              ) : showMappings && mappings.items.length > 0 ? (
                <SideList title="Project Mapping" items={mappings.items} />
              ) : showGallery ? (
                <SideList
                  title="Thư viện"
                  items={Object.entries(FOLDERS).map(([name, files]) => ({
                    id: name,
                    label: name,
                    detail: String(files.length),
                    active: folder === name,
                    onSelect: () => setFolder(name),
                  }))}
                />
              ) : (
                <div className={styles.hint}>
                  <strong>Ciputra Hanoi</strong>
                  <p>
                    {viewItem
                      ? "Chọn một mục ở danh mục phía trên để bắt đầu."
                      : "Chạm vào công trình trên ảnh để xem chi tiết."}
                  </p>
                </div>
              )}

              <button
                type="button"
                className={styles.film}
                ref={filmButton}
                onClick={() => (film ? closeFilm() : handleMenu(FILM_ITEM))}
              >
                <span>
                  <IconPlayerPlayFilled size={16} />
                </span>
                Xem phim dự án
              </button>
            </>
          )}
        </div>

        <div className={styles.power} data-editor={canEdit || undefined}>
          <span>{canEdit ? "Chế độ chỉnh sửa" : "Đèn mô hình"}</span>
          {!canEdit && (
            <>
              <button
                type="button"
                aria-pressed={lightsOn}
                disabled={sending}
                onClick={() => handleMenu(ON_ITEM)}
              >
                <IconSunHigh size={17} /> ON
              </button>
              <button
                type="button"
                aria-pressed={lightsOff}
                disabled={sending}
                onClick={() => handleMenu(OFF_ITEM)}
              >
                <IconPower size={17} /> OFF
              </button>
            </>
          )}
          <button
            type="button"
            className={styles.collapse}
            aria-label="Thu gọn menu"
            onClick={() => setCollapsed(true)}
          >
            <IconChevronRight size={18} />
          </button>
        </div>

        {panel === "filter" && (
          <div className={styles.filter}>
            <FilterMenu project_id={projectId} onClose={() => setPanel(null)} />
          </div>
        )}
      </aside>

      <SentNotice notice={notice} />

      <LoginModal
        opened={pendingItem !== null}
        onClose={handleLoginClose}
        onSuccess={handleLoginSuccess}
      />
      <PasswordModal opened={changingPassword} onClose={() => setChangingPassword(false)} />
      <LogoutModal opened={confirmLogout} onClose={() => setConfirmLogout(false)} />
      <RotateNotice />
    </div>
  );
}
