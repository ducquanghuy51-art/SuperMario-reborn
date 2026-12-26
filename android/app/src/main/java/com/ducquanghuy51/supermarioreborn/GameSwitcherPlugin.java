package com.ducquanghuy51.supermarioreborn;

import android.content.Intent;
import android.content.ActivityNotFoundException;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "GameSwitcher")
public class GameSwitcherPlugin extends Plugin {
    @PluginMethod public void openGame(PluginCall call) {
        String game = call.getString("game");
        String target;
        if ("mario".equals(game)) target = "com.ducquanghuy51.supermarioreborn";
        else if ("poke".equals(game)) target = "com.ducquanghuy51.pokeconnect";
        else { call.reject("Unknown game"); return; }
        Intent intent = getContext().getPackageManager().getLaunchIntentForPackage(target);
        if (intent == null) { call.reject("Game not installed"); return; }
        try {
            getActivity().startActivity(intent);
            call.resolve();
        } catch (ActivityNotFoundException | SecurityException error) {
            call.reject("Unable to open game");
        }
    }
}
