import config from 'src/context/config';
import { CustomizerContext } from 'src/context/CustomizerContext';
import { Link } from 'react-router-dom';
import { ReactComponent as LogoDark } from 'src/assets/images/logos/dark-logo.svg';
import { ReactComponent as LogoDarkRTL } from 'src/assets/images/logos/dark-rtl-logo.svg';
import { ReactComponent as LogoLight } from 'src/assets/images/logos/light-logo.svg';
import { ReactComponent as LogoLightRTL } from 'src/assets/images/logos/light-logo-rtl.svg';
import { styled } from '@mui/material';
import { useContext } from 'react'
import Logo1 from "src/assets/images/logos/logo.png";

const Logo = () => {
  const { isCollapse, isSidebarHover, activeDir, activeMode } = useContext(CustomizerContext);
  const TopbarHeight = config.topbarHeight;

  const LinkStyled = styled(Link)(() => ({
    height: TopbarHeight,
    width: isCollapse == "mini-sidebar" && !isSidebarHover ? '40px' : '180px',
    overflow: 'hidden',
    display: 'block',
  }));

  if (activeDir === 'ltr') {
    return (
      <LinkStyled to="/" style={{
        display: 'flex',
        alignItems: 'center',
      }}>
        {activeMode === 'dark' ? (
          <img src={Logo1} alt="Logo" style={{ height: '40px', width: 'auto' }} />
        ) : (
          <img src={Logo1} alt="Logo" style={{ height: '40px', width: 'auto' }} />
        )}
      </LinkStyled>
    );
  }
  return (
    <LinkStyled to="/" style={{
      display: 'flex',
      alignItems: 'center',
    }}>
      {activeMode === 'dark' ? (
        <img src={Logo1} alt="Logo" style={{ height: '40px', width: 'auto' }} />
      ) : (
        <img src={Logo1} alt="Logo" style={{ height: '40px', width: 'auto' }} />
      )}
    </LinkStyled>
  );
};

export default Logo;
