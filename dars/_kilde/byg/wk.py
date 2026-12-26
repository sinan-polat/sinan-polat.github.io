# Skærmbillede i WebKit (Safaris motor)
import sys,time,os
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
def driver(w=390,h=844):
    o=Options(); o.binary_location='/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser'; o.add_argument('--automation')
    d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver')); d.set_window_size(w,h); return d
if __name__=='__main__':
    d=driver(int(sys.argv[3]) if len(sys.argv)>3 else 390,int(sys.argv[4]) if len(sys.argv)>4 else 844)
    d.get(sys.argv[1]); time.sleep(1.2); d.save_screenshot(sys.argv[2]); print(d.execute_script('return [innerWidth,innerHeight,devicePixelRatio,navigator.userAgent]')); d.quit()
