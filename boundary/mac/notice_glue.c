typedef void (^angio_mac_answer)(_Bool granted, void *error);

extern void objc_msgSend(void);
extern void *sel_registerName(const char *name);

void angio_mac_ask_notices(unsigned long long center, unsigned long long options) {
    static const angio_mac_answer done = ^(_Bool granted, void *error) {
        (void)granted;
        (void)error;
    };
    void *ask = sel_registerName("requestAuthorizationWithOptions:completionHandler:");
    ((void (*)(void *, void *, unsigned long, angio_mac_answer))objc_msgSend)((void *)center, ask, (unsigned long)options, done);
}
