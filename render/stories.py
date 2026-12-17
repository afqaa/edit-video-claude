# Shot lists for the 5 Instagram Stories. Exec'd inside build_reel.py (GREEN/YELLOW/DARK defined there).
# (clip, start, end, options)  options: speed, fix, push, mute
STORIES = {
    1: [  # CINEMATIC INTRO
        ("3777", 0.0, 1.6, {}),                        # wide playground pan
        ("3808", 9.0, 10.0, {"fix": YELLOW}),          # toddler runs to camera laughing
        ("3804", 1.9, 2.9, {}),                        # slide into the ball pit
        ("3807", 1.5, 2.3, {}),                        # tube slide, smiling at camera
        ("3787", 3.5, 4.0, {}),                        # montage: LEGO
        ("3821", 0.3, 0.8, {}),                        # montage: art
        ("3828", 0.2, 0.7, {"fix": DARK}),             # montage: theatre popcorn
        ("3760", 0.0, 1.95, {"push": True}),           # MyToday signage
    ],
    2: [  # PLAYGROUND EXPERIENCE
        ("3777", 2.0, 3.0, {}),                        # wide ball pit
        ("3797", 2.0, 2.4, {"fix": GREEN}),            # run-up
        ("3797", 2.4, 3.2, {"fix": GREEN, "speed": 0.5, "mute": True}),  # jump, slow-mo
        ("3797", 3.2, 3.6, {"fix": GREEN}),            # landing
        ("3798", 3.5, 5.0, {}),                        # mum + son laughing in ball pit
        ("3782", 42.0, 43.4, {}),                      # slide together
        ("3779", 4.0, 5.4, {"fix": GREEN}),            # trampoline
        ("3807", 8.0, 9.0, {}),                        # bottom of the tube slide, smiling
    ],
    3: [  # ACTIVITIES & FACILITIES
        ("3786", 0.5, 1.5, {}),                        # into the LEGO room
        ("3787", 3.0, 4.2, {}),                        # building LEGO with mum
        ("3818", 0.0, 1.0, {}),                        # art: pencil close-up
        ("3820", 1.0, 2.2, {}),                        # art: teacher guiding (hands only)
        ("3821", 0.0, 1.2, {"push": True}),            # art: proud
        ("3842", 0.0, 1.5, {}),                        # baking studio
        ("3843", 2.0, 3.2, {}),                        # baking class in action
        ("3774", 0.4, 1.4, {}),                        # library
    ],
    4: [  # PERSONAL EXPERIENCE
        ("3767", 0.0, 1.0, {"fix": DARK}),             # into the Kids Theatre
        ("3827", 0.3, 1.3, {"fix": DARK}),             # movie screen
        ("3828", 0.0, 1.4, {"fix": DARK, "speed": 0.75, "mute": True}),  # popcorn, gentle slow-mo
        ("3829", 0.0, 1.4, {"fix": DARK}),             # mum + son selfie in the theatre
        ("3837", 0.0, 1.4, {}),                        # son sipping
        ("3800", 1.0, 2.6, {}),                        # mum smiling in the ball pit
        ("3841", 3.3, 4.9, {"speed": 0.8, "mute": True}),  # son dancing by the window, slow-mo
    ],
    5: [  # CAMPAIGN CTA
        ("3760", 0.0, 1.95, {"push": True}),           # MyToday entrance
        ("3777", 0.0, 1.5, {}),                        # wide playground
        ("3798", 3.5, 5.3, {}),                        # mum + son laughing
        ("3787", 3.0, 4.2, {}),                        # LEGO together
        ("3807", 1.5, 2.5, {}),                        # tube slide smile
        ("3841", 3.3, 7.3, {}),                        # son dancing by the window (final)
    ],
}
