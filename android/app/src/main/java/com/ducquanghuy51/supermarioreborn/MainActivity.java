package com.ducquanghuy51.supermarioreborn;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle savedInstanceState) {
        registerPlugin(GameSwitcherPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
