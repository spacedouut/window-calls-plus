const MR_DBUS_IFACE = `
<node>
  <interface name="org.gnome.Shell.Extensions.Windows">
    <method name="List">
      <arg type="s" direction="out" name="windows" />
    </method>
    <method name="Details">
      <arg type="u" direction="in" name="winid" />
      <arg type="s" direction="out" name="window" />
    </method>
    <method name="MoveResize">
      <arg type="u" direction="in" name="winid" />
      <arg type="i" direction="in" name="x" />
      <arg type="i" direction="in" name="y" />
      <arg type="u" direction="in" name="width" />
      <arg type="u" direction="in" name="height" />
    </method>
    <method name="Resize">
      <arg type="u" direction="in" name="winid" />
      <arg type="u" direction="in" name="width" />
      <arg type="u" direction="in" name="height" />
    </method>
    <method name="Move">
      <arg type="u" direction="in" name="winid" />
      <arg type="i" direction="in" name="x" />
      <arg type="i" direction="in" name="y" />
    </method>
    <method name="Raise">
      <arg type="u" direction="in" name="winid" />
    </method>
    <method name="Lower">
      <arg type="u" direction="in" name="winid" />
    </method>
    <method name="Activate">
      <arg type="u" direction="in" name="winid" />
    </method>
    <method name="Close">
      <arg type="u" direction="in" name="winid" />
    </method>
  </interface>
</node>
`;

function _get_window_by_wid(winid) {
  let win = global.get_window_actors().find(w => w.meta_window.get_id() == winid);
  if (!win) {
    throw new Error('winid not found');
  }
  return win;
}

function serializeWindow(win) {
  return JSON.stringify({
    id: win.meta_window.get_id(),
    title: win.meta_window.get_title(),
    wm_class: win.meta_window.get_wm_class(),
    wm_class_instance: win.meta_window.get_wm_class_instance(),
    width: win.meta_window.get_width(),
    height: win.meta_window.get_height(),
    x: win.meta_window.get_x(),
    y: win.meta_window.get_y(),
  });
}

export default class Extension {
  enable() {
    this._dbus = imports.gi.Gio.DBusExportedObject.wrapJSObject(MR_DBUS_IFACE, this);
    this._dbus.export(imports.gi.Gio.DBus.session, '/org/gnome/Shell/Extensions/Windows');
  }

  disable() {
    this._dbus.flush();
    this._dbus.unexport();
    delete this._dbus;
  }

  List() {
    let windows = global.get_window_actors();
    return JSON.stringify(windows.map(w => JSON.parse(serializeWindow(w))));
  }

  Details(winid) {
    let win = _get_window_by_wid(winid);
    return serializeWindow(win);
  }

  MoveResize(winid, x, y, width, height) {
    let win = _get_window_by_wid(winid).meta_window;
    win.move_resize_frame(true, x, y, width, height);
  }

  Resize(winid, width, height) {
    let win = _get_window_by_wid(winid).meta_window;
    win.move_resize_frame(true, win.get_x(), win.get_y(), width, height);
  }

  Move(winid, x, y) {
    let win = _get_window_by_wid(winid).meta_window;
    win.move_resize_frame(true, x, y, win.get_width(), win.get_height());
  }

  Activate(winid) {
    let win = _get_window_by_wid(winid).meta_window;
    win.activate(global.get_current_time());
  }

  Close(winid) {
    let win = _get_window_by_wid(winid).meta_window;
    win.delete(global.get_current_time());
  }

  Raise(winid) {
    let win = _get_window_by_wid(winid).meta_window;
    win.raise();
  }

  Lower(winid) {
    let win = _get_window_by_wid(winid).meta_window;
    win.lower();
  }
}
