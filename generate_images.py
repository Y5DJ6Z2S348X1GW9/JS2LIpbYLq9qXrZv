#!/usr/bin/env python3
"""
Generate all required images and icons for the File Disguiser website
This script creates all necessary visual assets using PIL (Pillow)
"""

import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math

# Create directories if they don't exist
os.makedirs('assets/icons', exist_ok=True)
os.makedirs('assets/images', exist_ok=True)

def create_gradient_background(width, height, color1, color2):
    """Create a gradient background"""
    base = Image.new('RGB', (width, height), color1)
    top = Image.new('RGB', (width, height), color2)
    mask = Image.new('L', (width, height))
    mask_data = []
    for y in range(height):
        for x in range(width):
            mask_data.append(int(255 * (y / height)))
    mask.putdata(mask_data)
    base.paste(top, (0, 0), mask)
    return base

def create_logo(size=512):
    """Create main logo"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Draw a stylized eye/shield icon
    center = size // 2
    radius = size // 3
    
    # Outer circle (shield)
    draw.ellipse([center - radius, center - radius, center + radius, center + radius],
                 fill=(102, 126, 234, 255), outline=(81, 104, 211, 255), width=size//40)
    
    # Inner design (eye)
    eye_width = radius * 1.2
    eye_height = radius * 0.6
    draw.ellipse([center - eye_width/2, center - eye_height/2,
                  center + eye_width/2, center + eye_height/2],
                 fill=(255, 255, 255, 255))
    
    # Pupil
    pupil_radius = radius * 0.3
    draw.ellipse([center - pupil_radius, center - pupil_radius,
                  center + pupil_radius, center + pupil_radius],
                 fill=(118, 107, 162, 255))
    
    # Highlight
    highlight_radius = pupil_radius * 0.4
    draw.ellipse([center - pupil_radius/2 - highlight_radius/2, 
                  center - pupil_radius/2 - highlight_radius/2,
                  center - pupil_radius/2 + highlight_radius/2,
                  center - pupil_radius/2 + highlight_radius/2],
                 fill=(255, 255, 255, 200))
    
    img.save('assets/icons/logo.png', 'PNG')
    print("✓ Created logo.png")

def create_favicon():
    """Create favicon from logo"""
    logo = Image.open('assets/icons/logo.png')
    logo = logo.resize((32, 32), Image.Resampling.LANCZOS)
    logo.save('assets/icons/favicon.ico', 'ICO')
    print("✓ Created favicon.ico")

def create_upload_icon(size=256):
    """Create upload icon"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Draw cloud
    cloud_color = (102, 126, 234, 255)
    center_x, center_y = size // 2, size // 2
    
    # Cloud circles
    draw.ellipse([size*0.25, size*0.35, size*0.55, size*0.65], fill=cloud_color)
    draw.ellipse([size*0.45, size*0.35, size*0.75, size*0.65], fill=cloud_color)
    draw.ellipse([size*0.35, size*0.4, size*0.65, size*0.7], fill=cloud_color)
    
    # Upload arrow
    arrow_color = (255, 255, 255, 255)
    arrow_width = size // 15
    
    # Arrow shaft
    draw.rectangle([center_x - arrow_width, center_y, 
                    center_x + arrow_width, size*0.75],
                   fill=arrow_color)
    
    # Arrow head
    arrow_points = [
        (center_x, size*0.3),
        (center_x - size*0.15, center_y),
        (center_x + size*0.15, center_y)
    ]
    draw.polygon(arrow_points, fill=arrow_color)
    
    img.save('assets/icons/upload.png', 'PNG')
    print("✓ Created upload.png")

def create_download_icon(size=256):
    """Create download icon"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    center_x, center_y = size // 2, size // 2
    color = (72, 187, 120, 255)
    arrow_width = size // 15
    
    # Arrow shaft
    draw.rectangle([center_x - arrow_width, size*0.25, 
                    center_x + arrow_width, center_y],
                   fill=color)
    
    # Arrow head (pointing down)
    arrow_points = [
        (center_x, size*0.65),
        (center_x - size*0.15, center_y),
        (center_x + size*0.15, center_y)
    ]
    draw.polygon(arrow_points, fill=color)
    
    # Base line
    draw.rectangle([size*0.25, size*0.7, size*0.75, size*0.75], fill=color)
    
    img.save('assets/icons/download.png', 'PNG')
    print("✓ Created download.png")

def create_image_icon(size=256):
    """Create image/photo icon"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Frame
    frame_color = (102, 126, 234, 255)
    draw.rectangle([size*0.15, size*0.15, size*0.85, size*0.85], 
                   outline=frame_color, width=size//30)
    
    # Mountain/landscape
    mountain_color = (118, 107, 162, 255)
    points = [
        (size*0.2, size*0.75),
        (size*0.4, size*0.45),
        (size*0.6, size*0.75)
    ]
    draw.polygon(points, fill=mountain_color)
    
    points = [
        (size*0.5, size*0.75),
        (size*0.7, size*0.5),
        (size*0.8, size*0.75)
    ]
    draw.polygon(points, fill=mountain_color)
    
    # Sun
    sun_color = (237, 137, 54, 255)
    draw.ellipse([size*0.6, size*0.25, size*0.75, size*0.4], fill=sun_color)
    
    img.save('assets/icons/image.png', 'PNG')
    print("✓ Created image.png")

def create_file_icon(size=256):
    """Create generic file icon"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    color = (102, 126, 234, 255)
    
    # Document shape
    doc_left = size * 0.25
    doc_right = size * 0.75
    doc_top = size * 0.15
    doc_bottom = size * 0.85
    fold_size = size * 0.15
    
    # Main rectangle
    points = [
        (doc_left, doc_top + fold_size),
        (doc_left, doc_bottom),
        (doc_right, doc_bottom),
        (doc_right, doc_top),
        (doc_right - fold_size, doc_top),
        (doc_left, doc_top + fold_size)
    ]
    draw.polygon(points, fill=color)
    
    # Folded corner
    fold_points = [
        (doc_right - fold_size, doc_top),
        (doc_right, doc_top + fold_size),
        (doc_right - fold_size, doc_top + fold_size)
    ]
    draw.polygon(fold_points, fill=(81, 104, 211, 255))
    
    # Lines
    line_color = (255, 255, 255, 200)
    for i in range(3):
        y = size * (0.4 + i * 0.12)
        draw.rectangle([size*0.35, y, size*0.65, y + size*0.03], fill=line_color)
    
    img.save('assets/icons/file.png', 'PNG')
    print("✓ Created file.png")

def create_archive_icon(size=256):
    """Create archive/zip icon"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    color = (237, 137, 54, 255)
    
    # Box
    draw.rectangle([size*0.25, size*0.3, size*0.75, size*0.8], 
                   fill=color, outline=(200, 100, 30, 255), width=size//40)
    
    # Zipper
    zipper_color = (255, 255, 255, 255)
    for i in range(5):
        y = size * (0.35 + i * 0.08)
        draw.rectangle([size*0.47, y, size*0.53, y + size*0.05], fill=zipper_color)
    
    # Zipper pull
    draw.ellipse([size*0.45, size*0.25, size*0.55, size*0.35], fill=zipper_color)
    
    img.save('assets/icons/archive.png', 'PNG')
    print("✓ Created archive.png")

def create_video_icon(size=256):
    """Create video icon"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Film strip
    color = (102, 126, 234, 255)
    draw.rectangle([size*0.2, size*0.25, size*0.8, size*0.75], fill=color)
    
    # Perforations
    perf_color = (255, 255, 255, 255)
    for i in range(5):
        x = size * (0.25 + i * 0.12)
        draw.rectangle([x, size*0.3, x + size*0.04, size*0.35], fill=perf_color)
        draw.rectangle([x, size*0.65, x + size*0.04, size*0.7], fill=perf_color)
    
    # Play button
    play_color = (255, 255, 255, 255)
    center_x, center_y = size // 2, size // 2
    play_points = [
        (center_x - size*0.08, center_y - size*0.12),
        (center_x - size*0.08, center_y + size*0.12),
        (center_x + size*0.12, center_y)
    ]
    draw.polygon(play_points, fill=play_color)
    
    img.save('assets/icons/video.png', 'PNG')
    print("✓ Created video.png")

def create_success_icon(size=256):
    """Create success/checkmark icon"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Circle
    center = size // 2
    radius = size // 3
    draw.ellipse([center - radius, center - radius, center + radius, center + radius],
                 fill=(72, 187, 120, 255))
    
    # Checkmark
    check_color = (255, 255, 255, 255)
    check_width = size // 20
    
    # Draw thick checkmark
    points = [
        (size*0.35, size*0.5),
        (size*0.45, size*0.6),
        (size*0.65, size*0.4)
    ]
    
    for offset in range(-check_width, check_width):
        offset_points = [(x + offset, y) for x, y in points]
        draw.line(offset_points, fill=check_color, width=check_width)
    
    img.save('assets/icons/success.png', 'PNG')
    print("✓ Created success.png")

def create_warning_icon(size=256):
    """Create warning icon"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Triangle
    color = (237, 137, 54, 255)
    center_x = size // 2
    points = [
        (center_x, size * 0.15),
        (size * 0.15, size * 0.85),
        (size * 0.85, size * 0.85)
    ]
    draw.polygon(points, fill=color)
    
    # Exclamation mark
    exc_color = (255, 255, 255, 255)
    draw.rectangle([center_x - size*0.05, size*0.35, 
                    center_x + size*0.05, size*0.6], fill=exc_color)
    draw.ellipse([center_x - size*0.06, size*0.65, 
                  center_x + size*0.06, size*0.77], fill=exc_color)
    
    img.save('assets/icons/warning.png', 'PNG')
    print("✓ Created warning.png")

def create_info_icon(size=256):
    """Create info icon"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Circle
    center = size // 2
    radius = size // 3
    draw.ellipse([center - radius, center - radius, center + radius, center + radius],
                 fill=(66, 153, 225, 255))
    
    # Letter 'i'
    i_color = (255, 255, 255, 255)
    draw.ellipse([center - size*0.06, size*0.32, 
                  center + size*0.06, size*0.42], fill=i_color)
    draw.rectangle([center - size*0.05, size*0.48, 
                    center + size*0.05, size*0.7], fill=i_color)
    
    img.save('assets/icons/info.png', 'PNG')
    print("✓ Created info.png")

def create_process_icon(size=256):
    """Create process/gear icon"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    center_x, center_y = size // 2, size // 2
    color = (102, 126, 234, 255)
    
    # Draw gear
    inner_radius = size // 5
    outer_radius = size // 3
    teeth = 8
    
    points = []
    for i in range(teeth * 2):
        angle = (i * math.pi) / teeth
        if i % 2 == 0:
            radius = outer_radius
        else:
            radius = inner_radius
        x = center_x + radius * math.cos(angle)
        y = center_y + radius * math.sin(angle)
        points.append((x, y))
    
    draw.polygon(points, fill=color)
    
    # Center hole
    hole_radius = size // 8
    draw.ellipse([center_x - hole_radius, center_y - hole_radius,
                  center_x + hole_radius, center_y + hole_radius],
                 fill=(255, 255, 255, 255))
    
    img.save('assets/icons/process.png', 'PNG')
    print("✓ Created process.png")

def create_copy_icon(size=256):
    """Create copy/duplicate icon"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    color = (102, 126, 234, 255)
    
    # Back rectangle
    draw.rectangle([size*0.35, size*0.35, size*0.85, size*0.85], 
                   fill=color, outline=(81, 104, 211, 255), width=size//40)
    
    # Front rectangle
    draw.rectangle([size*0.15, size*0.15, size*0.65, size*0.65], 
                   fill=(118, 107, 162, 255), outline=(81, 104, 211, 255), width=size//40)
    
    img.save('assets/icons/copy.png', 'PNG')
    print("✓ Created copy.png")

def create_close_icon(size=256):
    """Create close/X icon"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    color = (245, 101, 101, 255)
    width = size // 15
    
    # X shape
    draw.line([size*0.25, size*0.25, size*0.75, size*0.75], 
              fill=color, width=width)
    draw.line([size*0.75, size*0.25, size*0.25, size*0.75], 
              fill=color, width=width)
    
    # Circle border
    center = size // 2
    radius = size // 3
    draw.ellipse([center - radius, center - radius, center + radius, center + radius],
                 outline=color, width=width)
    
    img.save('assets/icons/close.png', 'PNG')
    print("✓ Created close.png")

def create_default_image():
    """Create default placeholder image"""
    img = create_gradient_background(800, 600, (102, 126, 234), (118, 107, 162))
    draw = ImageDraw.Draw(img)
    
    # Add text
    text = "文件伪装工具"
    # Use default font since custom fonts might not be available
    try:
        font = ImageFont.truetype("arial.ttf", 80)
    except:
        font = ImageFont.load_default()
    
    # Get text bbox
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    
    # Draw text in center
    x = (800 - text_width) // 2
    y = (600 - text_height) // 2
    draw.text((x, y), text, fill=(255, 255, 255, 255), font=font)
    
    img.save('assets/images/default.jpg', 'JPEG', quality=95)
    print("✓ Created default.jpg")

def main():
    """Generate all images"""
    print("Generating images for File Disguiser...")
    print("=" * 50)
    
    # Create all icons
    create_logo()
    create_favicon()
    create_upload_icon()
    create_download_icon()
    create_image_icon()
    create_file_icon()
    create_archive_icon()
    create_video_icon()
    create_success_icon()
    create_warning_icon()
    create_info_icon()
    create_process_icon()
    create_copy_icon()
    create_close_icon()
    
    # Create default image
    create_default_image()
    
    print("=" * 50)
    print("✓ All images generated successfully!")
    print(f"Icons saved to: assets/icons/")
    print(f"Images saved to: assets/images/")

if __name__ == '__main__':
    main()

