<<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SEAMplify</title>
    <style>
        /* --- CSS STYLES --- */
        :root {
            --primary-blue: #3FBDF1; /* Adjusted to match the image cyan/blue */
            --text-grey: #888;
            --white: #ffffff;
        }

        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f4f4f4;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
        }

        /* Mobile Container Simulation */
        .mobile-container {
            width: 100%;
            max-width: 414px; /* iPhone Max width */
            height: 100vh;
            max-height: 896px;
            background-color: var(--white);
            position: relative;
            display: flex;
            flex-direction: column;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
            overflow: hidden;
            border-top: 10px solid var(--primary-blue); /* The blue strip at the top */
        }

        /* --- Header Section --- */
        header {
            padding: 30px 25px;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
        }

        /* Hamburger Menu (3 lines) */
        .menu-btn {
            display: flex;
            flex-direction: column;
            gap: 5px;
            cursor: pointer;
            text-decoration: none;
            width: 30px;
        }

        .menu-line {
            width: 25px;
            height: 3px;
            background-color: var(--primary-blue);
            border-radius: 2px;
        }

        .tagline {
            font-size: 0.7rem;
            color: var(--text-grey);
            text-align: right;
            line-height: 1.4;
            font-weight: 500;
        }

        /* --- Main Content --- */
        main {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-start;
            padding-top: 20px;
            gap: 40px;
        }

        /* Logo Area */
        .brand-container {
            text-align: center;
        }

        .logo-svg {
            width: 120px;
            height: auto;
            fill: var(--primary-blue); /* Color the SVG blue */
            margin-bottom: -10px;
        }

        .brand-name {
            font-size: 2.5rem;
            font-weight: 800;
            color: var(--primary-blue);
            letter-spacing: -1px;
            margin-top: 5px;
        }

        /* Welcome Aboard Button/Link */
        .welcome-card {
            background-color: var(--primary-blue);
            width: 80%;
            aspect-ratio: 1 / 1; /* Makes it a square */
            border-radius: 45px;
            display: flex;
            justify-content: center;
            align-items: center;
            text-decoration: none;
            transition: transform 0.2s ease;
            box-shadow: 0 10px 20px rgba(63, 189, 241, 0.3);
        }

        .welcome-card:hover {
            transform: scale(1.02);
        }

        .welcome-text {
            color: var(--white);
            font-size: 2.8rem;
            font-weight: 800;
            text-align: center;
            line-height: 1.1;
            font-family: Arial, Helvetica, sans-serif; /* Tight bold font */
        }

        /* --- Footer Section --- */
        footer {
            padding: 30px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 10px;
        }

        .learn-more-btn {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 8px 20px;
            border: 1px solid var(--primary-blue);
            border-radius: 50px;
            text-decoration: none;
            color: var(--text-grey);
            font-size: 0.7rem;
            font-weight: 600;
            transition: background 0.2s;
        }

        .learn-more-btn:hover {
            background-color: #f0faff;
        }

        .arrow-icon {
            background-color: var(--primary-blue);
            color: white;
            border-radius: 50%;
            width: 16px;
            height: 16px;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 10px;
        }

        .copyright {
            font-size: 0.5rem;
            color: #ccc;
            margin-top: 5px;
        }

    </style>
</head>
<body>

    <div class="mobile-container">
        
        <header>
            <a href="#" class="menu-btn" aria-label="Menu">
                <span class="menu-line"></span>
                <span class="menu-line"></span>
                <span class="menu-line"></span>
            </a>

            <div class="tagline">
                Sail Through Learning,<br>
                the Simple Way.
            </div>
        </header>

        <main>
            <div class="brand-container">
                <svg class="logo-svg" viewBox="0 0 100 60" xmlns="http://www.w3.org/2000/svg">
                    <path d="M10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#3FBDF1" stroke-width="4" stroke-linecap="round"/>
                    <path d="M50 10 L50 25" stroke="#3FBDF1" stroke-width="4" stroke-linecap="round"/>
                    <path d="M22 22 L32 32" stroke="#3FBDF1" stroke-width="3" stroke-linecap="round"/>
                    <path d="M78 22 L68 32" stroke="#3FBDF1" stroke-width="3" stroke-linecap="round"/>
                    <path d="M40 50 L50 35 L60 50" fill="none" stroke="#3FBDF1" stroke-width="3" stroke-linejoin="round"/>
                    <line x1="15" y1="50" x2="85" y2="50" stroke="#3FBDF1" stroke-width="4" stroke-linecap="round"/>
                </svg>
                
                <h1 class="brand-name">SEAMplify</h1>
            </div>

            <a href="#" class="welcome-card">
                <div class="welcome-text">
                    Welcome<br>Aboard
                </div>
            </a>
        </main>

        <footer>
            <a href="#" class="learn-more-btn">
                <div class="arrow-icon">></div>
                LEARN MORE
            </a>
            <p class="copyright">SeamInnovators</p>
        </footer>

    </div>

</body>
</html>