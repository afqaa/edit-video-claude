# Shot lists for the 5 Instagram Stories. Exec'd inside build_reel.py (GREEN/YELLOW/DARK defined there).
# (clip, start, end, options)  options: speed, fix, push, mute
#
# v2: built only from clips NOT used in the Reel or the first Stories render.
# Exception: baking was only filmed in 3842/3843, so those two appear again, using different seconds.
STORIES = {
    1: [  # CINEMATIC INTRO
        ("3778", 0.0, 1.4, {}),                        # wide: playhouse + slides
        ("3783", 0.2, 1.2, {}),                        # toddler in the ball pit, looking up
        ("3776", 0.0, 1.2, {"fix": GREEN}),            # jumping on the trampoline
        ("3799", 4.2, 5.2, {}),                        # son beside mum in the ball pit
        ("3793", 1.0, 1.5, {}),                        # montage: LEGO hands
        ("3819", 1.0, 1.5, {}),                        # montage: colouring
        ("3830", 1.0, 1.5, {"fix": DARK}),             # montage: Kids Theatre
        ("3761", 0.0, 1.15, {"push": True}),           # MyToday reception + logo
    ],
    2: [  # PLAYGROUND EXPERIENCE
        ("3781", 10.0, 11.2, {"fix": GREEN}),          # wide trampoline zone
        ("3801", 1.4, 2.0, {}),                        # about to tip into the balls
        ("3801", 2.0, 2.8, {"speed": 0.5, "mute": True}),  # sliding into the ball pit, slow-mo
        ("3810", 0.0, 1.5, {}),                        # lying in the ball pit, smiling
        ("3799", 0.0, 1.4, {}),                        # mum's selfie in the ball pit
        ("3809", 5.0, 6.4, {"fix": YELLOW}),           # mum jumping on the trampoline
        ("3805", 9.5, 11.5, {"fix": GREEN}),           # mum + son playing on the trampoline
    ],
    3: [  # ACTIVITIES & FACILITIES
        ("3788", 0.0, 1.0, {}),                        # LEGO: grabbing bricks
        ("3789", 0.0, 1.2, {}),                        # LEGO: building
        ("3815", 5.5, 6.9, {}),                        # art: mum + son at the art table
        ("3819", 2.0, 3.2, {}),                        # art: colouring close-up
        ("3842", 2.0, 3.4, {}),                        # baking studio (different seconds)
        ("3843", 3.6, 4.8, {}),                        # baking class (different seconds)
        ("3795", 4.0, 5.4, {}),                        # library: mum reading a book
        ("3812", 1.5, 2.7, {}),                        # café lounge by the windows
    ],
    4: [  # PERSONAL EXPERIENCE
        ("3766", 0.3, 1.3, {}),                        # Kids Theatre movie schedule
        ("3768", 0.6, 1.6, {}),                        # theatre seats
        ("3830", 2.0, 3.8, {"fix": DARK}),             # mum + son watching the movie
        ("3839", 2.0, 3.4, {}),                        # snack + drink
        ("3836", 0.0, 1.4, {"speed": 0.75, "mute": True}),  # son with his drink, gentle slow-mo
        ("3838", 1.5, 2.9, {}),                        # mum enjoying a snack
        ("3796", 0.0, 1.6, {}),                        # son with a picture book
    ],
    5: [  # CAMPAIGN CTA
        ("3812", 0.0, 1.4, {}),                        # bright café lounge by the windows
        ("3781", 2.0, 3.8, {"fix": GREEN}),            # wide trampoline zone
        ("3810", 3.0, 4.8, {}),                        # ball pit
        ("3824", 0.2, 1.1, {}),                        # lounge booths
        ("3822", 0.0, 2.2, {}),                        # corridor walk
        ("3805", 16.4, 19.4, {"fix": GREEN}),          # crawling to camera, smiling (final)
    ],
}
