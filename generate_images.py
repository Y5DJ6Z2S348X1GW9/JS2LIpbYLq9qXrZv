"""
生成网站所需的图片资源
包括图标、默认图片等
"""

from PIL import Image, ImageDraw, ImageFont
import os

# 创建资源目录
os.makedirs('assets/icons', exist_ok=True)
os.makedirs('assets/images', exist_ok=True)

def create_icon(name, size, color, shape='circle', text=None):
    """创建图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 确保颜色是RGBA格式
    if isinstance(color, tuple) and len(color) == 3:
        color = color + (255,)  # 添加alpha通道
    
    if shape == 'circle':
        draw.ellipse([0, 0, size-1, size-1], fill=color)
    elif shape == 'square':
        draw.rectangle([0, 0, size-1, size-1], fill=color)
    elif shape == 'rounded':
        radius = size // 8
        draw.rounded_rectangle([0, 0, size-1, size-1], radius=radius, fill=color)
    
    if text:
        try:
            font = ImageFont.truetype("arial.ttf", size // 3)
        except:
            font = ImageFont.load_default()
        bbox = draw.textbbox((0, 0), text, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]
        position = ((size - text_width) // 2, (size - text_height) // 2)
        draw.text(position, text, fill=(255, 255, 255), font=font)
    
    return img

def create_gradient_background(width, height, colors):
    """创建渐变背景"""
    img = Image.new('RGB', (width, height))
    pixels = img.load()
    
    for y in range(height):
        ratio = y / height
        r = int(colors[0][0] * (1 - ratio) + colors[1][0] * ratio)
        g = int(colors[0][1] * (1 - ratio) + colors[1][1] * ratio)
        b = int(colors[0][2] * (1 - ratio) + colors[1][2] * ratio)
        
        for x in range(width):
            pixels[x, y] = (r, g, b)
    
    return img

def create_logo():
    """创建Logo"""
    size = 512
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 创建渐变背景圆形
    center = size // 2
    radius = size // 2 - 20
    
    # 外圈
    for i in range(radius):
        alpha = int(255 * (1 - i / radius))
        color = (99, 102, 241, alpha)
        draw.ellipse([center-radius+i, center-radius+i, center+radius-i, center+radius-i], 
                    fill=color, outline=None)
    
    # 内圈
    inner_radius = radius - 40
    draw.ellipse([center-inner_radius, center-inner_radius, 
                 center+inner_radius, center+inner_radius], 
                fill=(255, 255, 255, 255))
    
    # 添加文字或符号
    try:
        font = ImageFont.truetype("arial.ttf", size // 4)
    except:
        font = ImageFont.load_default()
    
    text = "FD"
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    position = ((size - text_width) // 2, (size - text_height) // 2 - 20)
    draw.text(position, text, fill=(99, 102, 241), font=font)
    
    # 保存不同尺寸
    img.save('assets/icons/logo.png')
    img.resize((48, 48), Image.Resampling.LANCZOS).save('assets/icons/logo.png')

def create_favicon():
    """创建favicon"""
    # Favicon需要保存为ICO格式，PIL可能不支持，所以保存为PNG
    img = create_icon('favicon', 32, (99, 102, 241), 'circle', 'F')
    # 尝试保存为ICO，如果失败则保存为PNG
    try:
        img.save('assets/icons/favicon.ico')
    except:
        img.save('assets/icons/favicon.png')

def create_upload_icon():
    """创建上传图标"""
    size = 256
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制上传箭头
    center = size // 2
    arrow_size = size // 3
    
    # 箭头主体
    points = [
        (center, center - arrow_size),
        (center - arrow_size // 2, center - arrow_size // 2),
        (center - arrow_size // 4, center - arrow_size // 2),
        (center - arrow_size // 4, center + arrow_size // 2),
        (center + arrow_size // 4, center + arrow_size // 2),
        (center + arrow_size // 4, center - arrow_size // 2),
        (center + arrow_size // 2, center - arrow_size // 2),
    ]
    draw.polygon(points, fill=(99, 102, 241))
    
    # 底部横线
    line_width = arrow_size
    draw.rectangle([center - line_width // 2, center + arrow_size // 2 + 10,
                   center + line_width // 2, center + arrow_size // 2 + 20],
                  fill=(99, 102, 241))
    
    img.save('assets/icons/upload.png')

def create_file_icons():
    """创建文件相关图标"""
    icons_config = [
        ('file.png', (59, 130, 246), 'F'),
        ('archive.png', (16, 185, 129), 'Z'),
        ('video.png', (239, 68, 68), 'V'),
        ('image.png', (168, 85, 247), 'I'),
        ('close.png', (239, 68, 68), '×'),
        ('download.png', (16, 185, 129), '↓'),
        ('success.png', (16, 185, 129), '✓'),
        ('process.png', (99, 102, 241), '▶'),
        ('info.png', (59, 130, 246), 'i'),
        ('warning.png', (245, 158, 11), '!'),
        ('copy.png', (107, 114, 128), 'C'),
    ]
    
    for filename, color, text in icons_config:
        img = create_icon(filename, 256, color, 'rounded', text)
        img.save(f'assets/icons/{filename}')

def create_default_image():
    """创建默认图片"""
    width, height = 1920, 1080
    
    # 创建渐变背景
    img = create_gradient_background(width, height, 
                                     [(102, 126, 234), (118, 75, 162)])
    
    draw = ImageDraw.Draw(img)
    
    # 添加装饰性图案
    center_x, center_y = width // 2, height // 2
    
    # 绘制同心圆
    for i in range(5):
        radius = 200 + i * 50
        alpha = 30 - i * 5
        color = (255, 255, 255, alpha)
        draw.ellipse([center_x - radius, center_y - radius,
                     center_x + radius, center_y + radius],
                    outline=(255, 255, 255, alpha), width=3)
    
    # 添加文字
    try:
        font_large = ImageFont.truetype("arial.ttf", 120)
        font_small = ImageFont.truetype("arial.ttf", 60)
    except:
        font_large = ImageFont.load_default()
        font_small = ImageFont.load_default()
    
    text1 = "文件伪装工具"
    text2 = "File Disguise Tool"
    
    bbox1 = draw.textbbox((0, 0), text1, font=font_large)
    bbox2 = draw.textbbox((0, 0), text2, font=font_small)
    
    text1_width = bbox1[2] - bbox1[0]
    text2_width = bbox2[2] - bbox2[0]
    
    draw.text(((width - text1_width) // 2, center_y - 100), 
             text1, fill=(255, 255, 255), font=font_large)
    draw.text(((width - text2_width) // 2, center_y + 50), 
             text2, fill=(255, 255, 255, 200), font=font_small)
    
    img.save('assets/images/default.jpg', quality=95)

def main():
    """主函数"""
    print("开始生成图片资源...")
    
    print("生成Logo...")
    create_logo()
    
    print("生成Favicon...")
    create_favicon()
    
    print("生成上传图标...")
    create_upload_icon()
    
    print("生成文件图标...")
    create_file_icons()
    
    print("生成默认图片...")
    create_default_image()
    
    print("所有图片资源生成完成！")

if __name__ == '__main__':
    main()

